import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.1-flash-lite';
const PORT = 3000;

const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const DIAGRAM_TYPES = new Set([
  'osi-layers',
  'os-process-states',
  'system-pipeline',
  'neural-network',
  'dsa-tree',
]);

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateContentResilient(
  ai: GoogleGenAI,
  params: {
    contents: Parameters<GoogleGenAI['models']['generateContent']>[0]['contents'];
    config?: Parameters<GoogleGenAI['models']['generateContent']>[0]['config'];
  }
) {
  const attempts: Array<{ model: string; thinkingLevel?: ThinkingLevel }> = [
    { model: PRIMARY_MODEL, thinkingLevel: ThinkingLevel.LOW },
    { model: FALLBACK_MODEL },
  ];

  let lastError: unknown;
  for (let i = 0; i < attempts.length; i++) {
    const attempt = attempts[i];
    try {
      const mergedConfig = attempt.thinkingLevel
        ? {
            ...params.config,
            thinkingConfig: { thinkingLevel: attempt.thinkingLevel },
          }
        : params.config;
      return await ai.models.generateContent({
        model: attempt.model,
        contents: params.contents,
        config: mergedConfig,
      });
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient = msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('429');
      if (!isTransient || i === attempts.length - 1) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 400 * (i + 1)));
    }
  }
  throw lastError;
}

const SYLLABUS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    subjectName: { type: Type.STRING },
    courseCode: { type: Type.STRING },
    description: { type: Type.STRING },
    units: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          unit: { type: Type.STRING },
          title: { type: Type.STRING },
          content: { type: Type.STRING },
          diagramType: { type: Type.STRING },
          diagramTitle: { type: Type.STRING },
          diagramCaption: { type: Type.STRING },
        },
      },
    },
    flashcards: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          front: { type: Type.STRING },
          back: { type: Type.STRING },
          formula: { type: Type.STRING },
        },
      },
    },
    quizzes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          correctIndex: { type: Type.INTEGER },
          explanation: { type: Type.STRING },
        },
      },
    },
  },
};

const SYLLABUS_PROMPT = `You are an expert computer science and engineering professor creating Notion-style study notes.
Extract the subject name, course code, and 3 to 4 structured units from the provided syllabus.
For each unit, write concise markdown containing:
- ## Architectural Overview with bullet points
- A formula callout block formatted exactly like:
> [!FORMULA]
> Formula name: expression
- A fenced code or pseudocode block (\`\`\`ts or \`\`\`python or \`\`\`c)
- A > [!NOTE] exam takeaway callout.
Choose diagramType strictly from: "osi-layers", "os-process-states", "system-pipeline", "neural-network", "dsa-tree".
Also generate 4 engineering flashcards and 4 multiple-choice quiz questions (4 options each, 0-based correctIndex, and concise explanation).`;

function isNonEmptyString(value: unknown, maxLen = 25000): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLen;
}

function normalizeDiagramType(value: unknown): string {
  return typeof value === 'string' && DIAGRAM_TYPES.has(value) ? value : 'system-pipeline';
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()) });
  });

  // 1. Syllabus Text -> Structured Folder & Study Kit
  app.post('/api/gemini/syllabus-text', async (req: Request, res: Response) => {
    const { syllabusText } = req.body as { syllabusText?: unknown };
    if (!isNonEmptyString(syllabusText, 25000)) {
      res.status(400).json({ error: 'Valid syllabusText is required.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }

    try {
      const response = await generateContentResilient(ai, {
        contents: `${SYLLABUS_PROMPT}\n\nSYLLABUS:\n${syllabusText}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: SYLLABUS_SCHEMA,
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as Record<string, unknown>;
      if (!parsed.subjectName || !Array.isArray(parsed.units) || parsed.units.length === 0) {
        res.status(502).json({ error: 'Incomplete syllabus response from Gemini.' });
        return;
      }

      res.json({ payload: parsed });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gemini request failed.';
      res.status(502).json({ error: message });
    }
  });

  // 2. Multimodal Syllabus Screenshot OCR -> Structured Folder & Study Kit
  app.post('/api/gemini/syllabus-image', async (req: Request, res: Response) => {
    const { base64Data, mimeType } = req.body as {
      base64Data?: unknown;
      mimeType?: unknown;
    };

    if (!isNonEmptyString(base64Data, 10_000_000)) {
      res.status(400).json({ error: 'Valid base64Data image payload is required.' });
      return;
    }
    if (typeof mimeType !== 'string' || !ALLOWED_IMAGE_MIMES.has(mimeType)) {
      res.status(400).json({ error: 'Unsupported image MIME type. Use PNG, JPEG, or WebP.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }

    try {
      const response = await generateContentResilient(ai, {
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: base64Data,
              },
            },
            {
              text: `${SYLLABUS_PROMPT}\n\nPerform OCR on this syllabus image and extract all units and topics cleanly.`,
            },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: SYLLABUS_SCHEMA,
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as Record<string, unknown>;
      if (!parsed.subjectName || !Array.isArray(parsed.units) || parsed.units.length === 0) {
        res.status(502).json({ error: 'Incomplete OCR response from Gemini.' });
        return;
      }

      res.json({ payload: parsed });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gemini OCR request failed.';
      res.status(502).json({ error: message });
    }
  });

  // 3. AI Enhance Note
  app.post('/api/gemini/enhance-note', async (req: Request, res: Response) => {
    const { unit, title, content, subjectName } = req.body as {
      unit?: unknown;
      title?: unknown;
      content?: unknown;
      subjectName?: unknown;
    };

    if (!isNonEmptyString(title, 300) || typeof content !== 'string' || content.length > 40000) {
      res.status(400).json({ error: 'Valid note title and content are required.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }

    const safeSubject = typeof subjectName === 'string' && subjectName.trim() ? subjectName.trim() : 'Engineering';
    const safeUnit = typeof unit === 'string' && unit.trim() ? unit.trim() : 'Unit';

    try {
      const response = await generateContentResilient(ai, {
        contents: `Enhance and expand this engineering study note for "${safeSubject}" (${safeUnit} — ${title}).
Preserve all existing markdown sections and improve structure by adding deeper engineering intuition, a > [!FORMULA] callout if helpful, an edge-case analysis, and a concise > [!NOTE] exam takeaway. Return pure markdown only, no outer code fence.

CURRENT NOTE:
${content}`,
      });

      const enhanced = response.text?.trim();
      if (!enhanced) {
        res.status(502).json({ error: 'Empty enhancement response from Gemini.' });
        return;
      }

      res.json({ content: enhanced });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gemini enhance request failed.';
      res.status(502).json({ error: message });
    }
  });

  // 4. AI Technical Diagram Selection & Caption
  app.post('/api/gemini/diagram', async (req: Request, res: Response) => {
    const { title, subjectName, currentType } = req.body as {
      title?: unknown;
      subjectName?: unknown;
      currentType?: unknown;
    };

    if (!isNonEmptyString(title, 300)) {
      res.status(400).json({ error: 'Valid note title is required.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }

    const safeSubject = typeof subjectName === 'string' && subjectName.trim() ? subjectName.trim() : 'Engineering';
    const safeCurrent = typeof currentType === 'string' ? currentType : 'none';

    try {
      const response = await generateContentResilient(ai, {
        contents: `Select the best technical diagram template for an engineering note titled "${title}" in "${safeSubject}".
If the current diagram type is "${safeCurrent}", pick a different complementary diagram type from: "osi-layers", "os-process-states", "system-pipeline", "neural-network", "dsa-tree".
Provide a crisp diagram title and a 1-sentence engineering caption.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING },
              title: { type: Type.STRING },
              caption: { type: Type.STRING },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        type?: unknown;
        title?: unknown;
        caption?: unknown;
      };

      res.json({
        diagram: {
          type: normalizeDiagramType(parsed.type),
          title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title.trim() : `${title} Diagram`,
          caption:
            typeof parsed.caption === 'string' && parsed.caption.trim()
              ? parsed.caption.trim()
              : `Engineering architecture diagram for ${title}.`,
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gemini diagram request failed.';
      res.status(502).json({ error: message });
    }
  });

  // 5. AI Flashcard Generation
  app.post('/api/gemini/flashcards', async (req: Request, res: Response) => {
    const { title, content, subjectName } = req.body as {
      title?: unknown;
      content?: unknown;
      subjectName?: unknown;
    };

    if (!isNonEmptyString(title, 300) || typeof content !== 'string' || content.length > 40000) {
      res.status(400).json({ error: 'Valid note title and content are required.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }

    const safeSubject = typeof subjectName === 'string' && subjectName.trim() ? subjectName.trim() : 'Engineering';

    try {
      const response = await generateContentResilient(ai, {
        contents: `Generate 3 concise, high-signal engineering flashcards from this note (${safeSubject} — ${title}). Include an optional formula string where applicable.

NOTE CONTENT:
${content}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                front: { type: Type.STRING },
                back: { type: Type.STRING },
                formula: { type: Type.STRING },
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '[]').trim()) as Array<{
        front?: unknown;
        back?: unknown;
        formula?: unknown;
      }>;
      const cards = Array.isArray(parsed)
        ? parsed
            .filter((c) => typeof c.front === 'string' && typeof c.back === 'string')
            .map((c) => ({
              front: String(c.front),
              back: String(c.back),
              formula: typeof c.formula === 'string' && c.formula.trim() ? c.formula.trim() : undefined,
            }))
        : [];

      if (cards.length === 0) {
        res.status(502).json({ error: 'No flashcards generated by Gemini.' });
        return;
      }

      res.json({ cards });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gemini flashcard request failed.';
      res.status(502).json({ error: message });
    }
  });

  // 6. AI Quiz Generation
  app.post('/api/gemini/quiz', async (req: Request, res: Response) => {
    const { subjectName, notes } = req.body as {
      subjectName?: unknown;
      notes?: unknown;
    };

    if (!isNonEmptyString(subjectName, 200) || !Array.isArray(notes)) {
      res.status(400).json({ error: 'Valid subjectName and notes array are required.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }

    const context = notes
      .slice(0, 3)
      .map((n: unknown) => {
        const item = (n ?? {}) as { unit?: unknown; title?: unknown; content?: unknown };
        const u = typeof item.unit === 'string' ? item.unit : 'Unit';
        const t = typeof item.title === 'string' ? item.title : 'Topic';
        const c = typeof item.content === 'string' ? item.content.slice(0, 900) : '';
        return `### ${u}: ${t}\n${c}`;
      })
      .join('\n\n');

    try {
      const response = await generateContentResilient(ai, {
        contents: `Generate 3 challenging multiple-choice engineering exam questions for "${subjectName}" based on these notes. Each question must have 4 options, a 0-based correctIndex, and a concise technical explanation.

NOTES:
${context}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctIndex: { type: Type.INTEGER },
                explanation: { type: Type.STRING },
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '[]').trim()) as Array<{
        question?: unknown;
        options?: unknown;
        correctIndex?: unknown;
        explanation?: unknown;
      }>;

      const questions = Array.isArray(parsed)
        ? parsed
            .filter(
              (q) =>
                typeof q.question === 'string' &&
                Array.isArray(q.options) &&
                q.options.length === 4 &&
                q.options.every((o) => typeof o === 'string') &&
                typeof q.correctIndex === 'number' &&
                q.correctIndex >= 0 &&
                q.correctIndex < 4 &&
                typeof q.explanation === 'string'
            )
            .map((q) => ({
              question: String(q.question),
              options: q.options as string[],
              correctIndex: Number(q.correctIndex),
              explanation: String(q.explanation),
            }))
        : [];

      if (questions.length === 0) {
        res.status(502).json({ error: 'No valid quiz questions generated by Gemini.' });
        return;
      }

      res.json({ questions });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gemini quiz request failed.';
      res.status(502).json({ error: message });
    }
  });

  // 7. Context-Aware AI Tutor Chat
  app.post('/api/gemini/tutor', async (req: Request, res: Response) => {
    const { prompt, activeNote, subjectName } = req.body as {
      prompt?: unknown;
      activeNote?: { unit?: unknown; title?: unknown; content?: unknown } | null;
      subjectName?: unknown;
    };

    if (!isNonEmptyString(prompt, 4000)) {
      res.status(400).json({ error: 'Valid tutor prompt is required.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }

    const safeSubject =
      typeof subjectName === 'string' && subjectName.trim() ? subjectName.trim() : 'Engineering';

    const contextBlock =
      activeNote && typeof activeNote.title === 'string' && typeof activeNote.content === 'string'
        ? `ACTIVE NOTE CONTEXT:\nSubject: ${safeSubject}\nUnit: ${
            typeof activeNote.unit === 'string' ? activeNote.unit : 'Unit'
          }\nTitle: ${activeNote.title}\nContent:\n${activeNote.content.slice(0, 2600)}`
        : 'No specific note is currently open. Answer generally as a concise computer science and systems engineering tutor.';

    try {
      const response = await generateContentResilient(ai, {
        contents: `${contextBlock}\n\nSTUDENT QUESTION:\n${prompt}`,
        config: {
          systemInstruction:
            'You are Norik AI Tutor, a calm, rigorous engineering professor. Give clear, concise answers in plain markdown with bullet points and inline code for formulas. Keep answers focused and under 180 words unless asked for a deep derivation.',
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Empty reply from Gemini tutor.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gemini tutor request failed.';
      res.status(502).json({ error: message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Norik server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Norik server:', err);
  process.exit(1);
});

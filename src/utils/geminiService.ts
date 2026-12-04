import {
  DiagramSpec,
  DiagramType,
  FlashcardItem,
  GeneratedSyllabusPayload,
  NoteItem,
  QuizQuestion,
} from '../types/norik';
import {
  buildLocalSyllabusPayload,
  parseMarkdownBlocks,
  pickDiagramTypeForTopic,
} from './workspaceLogic';

const DIAGRAM_TYPES: DiagramType[] = [
  'osi-layers',
  'os-process-states',
  'system-pipeline',
  'neural-network',
  'dsa-tree',
];

function normalizeDiagramType(value: unknown, fallbackText: string): DiagramType {
  if (typeof value === 'string' && DIAGRAM_TYPES.includes(value as DiagramType)) {
    return value as DiagramType;
  }
  return pickDiagramTypeForTopic(fallbackText);
}

async function postGeminiApi<T>(endpoint: string, body: Record<string, unknown>): Promise<T> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`API ${endpoint} failed with status ${response.status}`);
  }
  return (await response.json()) as T;
}

function sanitizeSyllabusPayload(
  parsed: Partial<GeneratedSyllabusPayload>,
  fallbackCode: string,
  fallbackDescPrefix: string
): GeneratedSyllabusPayload {
  if (!parsed.subjectName || !Array.isArray(parsed.units) || parsed.units.length === 0) {
    throw new Error('Incomplete syllabus payload');
  }

  return {
    subjectName: parsed.subjectName,
    courseCode: parsed.courseCode || fallbackCode,
    description: parsed.description || `${fallbackDescPrefix} ${parsed.subjectName}.`,
    units: parsed.units.map((u, idx) => ({
      unit: u.unit || `Unit ${idx + 1}`,
      title: u.title || `Core Topic ${idx + 1}`,
      content: u.content || '## Overview\n\nStructured notes generated from syllabus.',
      diagramType: normalizeDiagramType(u.diagramType, `${parsed.subjectName} ${u.title}`),
      diagramTitle: u.diagramTitle || `${u.title} Architecture`,
      diagramCaption: u.diagramCaption || `Visual architecture for ${u.title}.`,
    })),
    flashcards: Array.isArray(parsed.flashcards) ? parsed.flashcards : [],
    quizzes: Array.isArray(parsed.quizzes)
      ? parsed.quizzes.filter((q) => Array.isArray(q.options) && q.options.length >= 2)
      : [],
  };
}

export async function generateSyllabusFromText(
  syllabusText: string
): Promise<{ payload: GeneratedSyllabusPayload; usedGemini: boolean }> {
  try {
    const data = await postGeminiApi<{ payload: Partial<GeneratedSyllabusPayload> }>(
      '/api/gemini/syllabus-text',
      { syllabusText }
    );
    const sanitized = sanitizeSyllabusPayload(
      data.payload,
      'ENG-300',
      'Structured engineering notes for'
    );
    return { payload: sanitized, usedGemini: true };
  } catch {
    return { payload: buildLocalSyllabusPayload(syllabusText), usedGemini: false };
  }
}

export async function generateSyllabusFromImage(
  base64Data: string,
  mimeType: string,
  fileName: string
): Promise<{ payload: GeneratedSyllabusPayload; usedGemini: boolean }> {
  const fallbackText = `Course: ${fileName.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ') || 'Systems Engineering'} (ENG-350)
Unit 1: Core Architecture & Theoretical Foundations
- Formal abstractions, invariants, and structural models extracted from uploaded syllabus
Unit 2: Algorithms, State Machines & Analysis
- Runtime complexity bounds, bottleneck elimination, and trade-offs
Unit 3: Applied Engineering & Performance Optimization
- Fault tolerance, caching strategies, and production verification`;

  try {
    const data = await postGeminiApi<{ payload: Partial<GeneratedSyllabusPayload> }>(
      '/api/gemini/syllabus-image',
      { base64Data, mimeType, fileName }
    );
    const sanitized = sanitizeSyllabusPayload(
      data.payload,
      'ENG-350',
      'OCR-extracted engineering notes for'
    );
    return { payload: sanitized, usedGemini: true };
  } catch {
    return { payload: buildLocalSyllabusPayload(fallbackText), usedGemini: false };
  }
}

export async function enhanceNoteWithAI(
  note: NoteItem,
  subjectName: string
): Promise<{ content: string; usedGemini: boolean }> {
  const localEnhanced = `${note.content.trim()}

## Complexity & Design Trade-offs

When evaluating **${note.title}** in production ${subjectName} environments, balance asymptotic worst-case guarantees against constant-factor hardware costs (cache locality, lock contention, and memory bandwidth).

- **Best-Case Regime**: Exploits spatial/temporal locality and predictable control flow.
- **Failure Mode**: Unbounded queueing, cache thrashing, or unbalanced structural invariants under skewed workloads.

> [!FORMULA]
> Speedup (Amdahl's Law): S(N) = 1 / ((1 - P) + P / N)
> Where P is the parallelizable fraction and N is the number of execution units.

> [!NOTE]
> Exam Checklist for ${note.unit}: Be ready to trace state transitions step by step, justify boundary conditions, and derive the dominant complexity term.`;

  try {
    const data = await postGeminiApi<{ content?: string }>('/api/gemini/enhance-note', {
      unit: note.unit,
      title: note.title,
      content: note.content,
      subjectName,
    });
    const enhanced = data.content?.trim();
    if (!enhanced) throw new Error('Empty AI enhancement');
    return { content: enhanced, usedGemini: true };
  } catch {
    return { content: localEnhanced, usedGemini: false };
  }
}

export async function generateDiagramForNote(
  note: NoteItem,
  subjectName: string
): Promise<{ diagram: DiagramSpec; usedGemini: boolean }> {
  const currentIdx = note.diagram ? DIAGRAM_TYPES.indexOf(note.diagram.type) : -1;
  const nextLocalType =
    currentIdx === -1
      ? pickDiagramTypeForTopic(`${subjectName} ${note.title} ${note.content}`)
      : DIAGRAM_TYPES[(currentIdx + 1) % DIAGRAM_TYPES.length];

  const titlesByType: Record<DiagramType, { title: string; caption: string }> = {
    'osi-layers': {
      title: `${note.title} — Layered Protocol Stack`,
      caption: 'Encapsulation boundaries from application payload down to physical transmission framing.',
    },
    'os-process-states': {
      title: `${note.title} — Execution State Machine`,
      caption: 'Deterministic kernel transitions across Ready, Running, and Waiting queues.',
    },
    'system-pipeline': {
      title: `${note.title} — 5-Stage System Pipeline`,
      caption: 'Sequential throughput stages with buffer boundaries and feedback control.',
    },
    'neural-network': {
      title: `${note.title} — Layered Computation Graph`,
      caption: 'Weighted forward propagation across input, hidden transformation, and output layers.',
    },
    'dsa-tree': {
      title: `${note.title} — Balanced Structural Hierarchy`,
      caption: 'Logarithmic-depth tree topology with balanced left/right subtree invariants.',
    },
  };

  const fallbackDiagram: DiagramSpec = {
    type: nextLocalType,
    title: titlesByType[nextLocalType].title,
    caption: titlesByType[nextLocalType].caption,
  };

  try {
    const data = await postGeminiApi<{ diagram?: Partial<DiagramSpec> }>('/api/gemini/diagram', {
      title: note.title,
      subjectName,
      currentType: note.diagram?.type ?? 'none',
    });
    const parsed = data.diagram ?? {};
    const validType = normalizeDiagramType(parsed.type, `${subjectName} ${note.title}`);
    return {
      diagram: {
        type: validType,
        title: parsed.title || titlesByType[validType].title,
        caption: parsed.caption || titlesByType[validType].caption,
      },
      usedGemini: true,
    };
  } catch {
    return { diagram: fallbackDiagram, usedGemini: false };
  }
}

export async function generateFlashcardsForNote(
  note: NoteItem,
  subjectName: string
): Promise<{ cards: Omit<FlashcardItem, 'id' | 'createdAt'>[]; usedGemini: boolean }> {
  const localCards: Omit<FlashcardItem, 'id' | 'createdAt'>[] = [
    {
      folderId: note.folderId,
      noteId: note.id,
      front: `What core engineering invariant governs ${note.title} (${note.unit})?`,
      back: `In ${subjectName}, ${note.title} balances predictable worst-case latency, resource utilization, and structural correctness under load.`,
      formula: 'T_total = T_compute + T_overhead + T_wait',
      mastered: false,
    },
    {
      folderId: note.folderId,
      noteId: note.id,
      front: `Name one key bottleneck to monitor when implementing ${note.title}.`,
      back: `Overhead from state transitions, memory/cache misses, or header/metadata inflation can dominate throughput if bounds are exceeded.`,
      mastered: false,
    },
    {
      folderId: note.folderId,
      noteId: note.id,
      front: `How do you verify correctness of an implementation in ${note.unit}: ${note.title}?`,
      back: `Validate boundary inputs, check state transition invariants after every step, and measure complexity against the theoretical bound.`,
      mastered: false,
    },
  ];

  try {
    const data = await postGeminiApi<{
      cards?: Array<{ front?: string; back?: string; formula?: string }>;
    }>('/api/gemini/flashcards', {
      title: note.title,
      content: note.content,
      subjectName,
    });

    const valid = (data.cards ?? [])
      .filter((c) => c.front && c.back)
      .map((c) => ({
        folderId: note.folderId,
        noteId: note.id,
        front: c.front!,
        back: c.back!,
        formula: c.formula || undefined,
        mastered: false,
      }));
    if (valid.length === 0) throw new Error('No flashcards generated');
    return { cards: valid, usedGemini: true };
  } catch {
    return { cards: localCards, usedGemini: false };
  }
}

export async function generateQuizForSubject(
  folderId: string,
  subjectName: string,
  notes: NoteItem[]
): Promise<{ questions: Omit<QuizQuestion, 'id'>[]; usedGemini: boolean }> {
  const sampleTitle = notes[0]?.title ?? subjectName;
  const secondTitle = notes[1]?.title ?? `${subjectName} Systems`;

  const localQuestions: Omit<QuizQuestion, 'id'>[] = [
    {
      folderId,
      question: `In ${subjectName}, what is the primary goal of analyzing ${sampleTitle} mathematically before implementation?`,
      options: [
        'To bound worst-case latency, memory overhead, and scalability bottlenecks',
        'To eliminate the need for unit or integration testing',
        'To guarantee O(1) runtime regardless of input size',
        'To replace hardware constraints with higher-level syntax',
      ],
      correctIndex: 0,
      explanation: `Formal analysis in ${sampleTitle} establishes tight upper bounds on runtime, memory footprint, and edge-case failure behavior.`,
    },
    {
      folderId,
      question: `When scaling workloads in ${secondTitle}, which factor most commonly degrades real-world throughput before theoretical CPU limits are hit?`,
      options: [
        'Memory hierarchy misses, synchronization overhead, or queueing delays',
        'Variable identifier lengths in compiled binaries',
        'Number of source folders in the repository',
        'Whitespace indentation style in documentation',
      ],
      correctIndex: 0,
      explanation: `Cache/TLB misses, lock contention, and queueing latency dominate effective execution time in modern systems.`,
    },
    {
      folderId,
      question: `Which engineering practice best verifies invariants in ${subjectName}?`,
      options: [
        'Property-based checks on boundary conditions and state transitions',
        'Relying solely on a single nominal happy-path test',
        'Ignoring asymptotic growth for inputs larger than 100',
        'Disabling error-checking headers to reduce code lines',
      ],
      correctIndex: 0,
      explanation: `Testing boundary conditions and verifying invariants across state transitions catches off-by-one and concurrency bugs early.`,
    },
  ];

  try {
    const data = await postGeminiApi<{
      questions?: Array<Partial<Omit<QuizQuestion, 'id' | 'folderId'>>>;
    }>('/api/gemini/quiz', {
      subjectName,
      notes: notes.slice(0, 3).map((n) => ({
        unit: n.unit,
        title: n.title,
        content: n.content,
      })),
    });

    const valid = (data.questions ?? [])
      .filter(
        (q) =>
          q.question &&
          Array.isArray(q.options) &&
          q.options.length === 4 &&
          typeof q.correctIndex === 'number' &&
          q.correctIndex >= 0 &&
          q.correctIndex < 4 &&
          q.explanation
      )
      .map((q) => ({
        folderId,
        question: q.question!,
        options: q.options!,
        correctIndex: q.correctIndex!,
        explanation: q.explanation!,
      }));

    if (valid.length === 0) throw new Error('No quiz questions generated');
    return { questions: valid, usedGemini: true };
  } catch {
    return { questions: localQuestions, usedGemini: false };
  }
}

export async function askEngineeringTutor(
  prompt: string,
  activeNote: NoteItem | null,
  subjectName: string | null
): Promise<{ reply: string; usedGemini: boolean }> {
  const buildLocalReply = (): string => {
    const lower = prompt.toLowerCase();
    if (!activeNote) {
      return `Open any engineering note in Norik to anchor our session, or ask me about **Computer Networks**, **Operating Systems**, or **Data Structures & Algorithms**. Try opening a note and clicking **"Summarize this note"** or **"Exam question"**.`;
    }

    const formulaLines = parseMarkdownBlocks(activeNote.content)
      .filter((b) => b.type === 'formula')
      .flatMap((b) =>
        b.content
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
      );

    if (lower.includes('formula')) {
      if (formulaLines.length > 0) {
        return `Here are the key formulas from **${activeNote.title}** (${subjectName ?? activeNote.unit}):\n\n${formulaLines
          .map((f) => `- \`${f}\``)
          .join('\n')}\n\nMake sure you keep units consistent (bits vs bytes, ms vs seconds) when substituting values on exams.`;
      }
      return `Key quantitative relationship for **${activeNote.title}**:\n\n- Track throughput vs latency: \`Throughput = Work / (T_compute + T_overhead)\`\n- Check worst-case growth bounds before optimizing constant factors.`;
    }

    if (lower.includes('exam') || lower.includes('question')) {
      return `**Practice Exam Question (${activeNote.unit} — ${activeNote.title})**\n\nSuppose a system based on *${activeNote.title}* experiences a 4× increase in workload concurrency. Identify the primary bottleneck in the pipeline, state the governing formula from this note, and propose one architectural trade-off that reduces worst-case latency without violating correctness invariants.\n\n*Hint*: Refer to the callout formula and implementation block in your current note, then tell me your answer to check it!`;
    }

    if (lower.includes('summar')) {
      const headings = activeNote.content
        .split('\n')
        .filter((l) => l.startsWith('## '))
        .map((l) => l.replace(/^##\s+/, '').trim());
      const sectionList =
        headings.length > 0
          ? headings.map((h) => `- **${h}**`).join('\n')
          : '- Core architectural model and implementation constraints';
      return `**Summary of ${activeNote.title}** (${subjectName ?? activeNote.unit}):\n\n${sectionList}\n\n${
        formulaLines[0] ? `Core equation: \`${formulaLines[0]}\`` : 'Focus on tracing state transitions and verifying boundary conditions.'
      }`;
    }

    return `Regarding **${activeNote.title}** (${subjectName ?? activeNote.unit}):\n\nYour question touches on how theoretical invariants map to real hardware/protocol execution. In this unit, anchor your reasoning on the core state transitions and check the formula callout (\`${
      formulaLines[0] ?? 'T_total = T_compute + T_overhead'
    }\`). Ask me for a step-by-step worked example or an exam question whenever you are ready.`;
  };

  try {
    const data = await postGeminiApi<{ reply?: string }>('/api/gemini/tutor', {
      prompt,
      activeNote: activeNote
        ? {
            unit: activeNote.unit,
            title: activeNote.title,
            content: activeNote.content,
          }
        : null,
      subjectName,
    });
    const text = data.reply?.trim();
    if (!text) throw new Error('Empty tutor reply');
    return { reply: text, usedGemini: true };
  } catch {
    return { reply: buildLocalReply(), usedGemini: false };
  }
}

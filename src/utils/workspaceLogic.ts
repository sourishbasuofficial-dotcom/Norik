import {
  DiagramType,
  FlashcardItem,
  GeneratedSyllabusPayload,
  NoteItem,
  QuizAttempt,
  QuizQuestion,
  SubjectFolder,
  WorkspaceState,
} from '../types/norik';

export interface DashboardKpis {
  totalNotes: number;
  totalFolders: number;
  masteredFlashcards: number;
  totalFlashcards: number;
  flashcardMasteryPercent: number;
  quizAveragePercent: number;
  totalQuizAttempts: number;
}

export interface SubjectCoverageRow {
  folderId: string;
  subject: string;
  shortName: string;
  notes: number;
  flashcards: number;
  quizzes: number;
}

export interface MarkdownBlock {
  type: 'h1' | 'h2' | 'h3' | 'paragraph' | 'list' | 'ordered-list' | 'code' | 'formula' | 'callout';
  content: string;
  language?: string;
  items?: string[];
}

export function computeDashboardKpis(state: WorkspaceState): DashboardKpis {
  const totalNotes = state.notes.length;
  const totalFolders = state.folders.length;
  const totalFlashcards = state.flashcards.length;
  const masteredFlashcards = state.flashcards.filter((c) => c.mastered).length;
  const flashcardMasteryPercent =
    totalFlashcards > 0 ? Math.round((masteredFlashcards / totalFlashcards) * 100) : 0;

  const totalQuizAttempts = state.quizAttempts.length;
  const quizAveragePercent =
    totalQuizAttempts > 0
      ? Math.round(
          state.quizAttempts.reduce((acc, a) => acc + a.percentage, 0) / totalQuizAttempts
        )
      : 0;

  return {
    totalNotes,
    totalFolders,
    masteredFlashcards,
    totalFlashcards,
    flashcardMasteryPercent,
    quizAveragePercent,
    totalQuizAttempts,
  };
}

export function computeSubjectCoverage(state: WorkspaceState): SubjectCoverageRow[] {
  return state.folders.map((folder) => {
    const notes = state.notes.filter((n) => n.folderId === folder.id).length;
    const flashcards = state.flashcards.filter((f) => f.folderId === folder.id).length;
    const quizzes = state.quizzes.filter((q) => q.folderId === folder.id).length;
    const shortName =
      folder.name.length > 18 ? `${folder.name.slice(0, 16).trim()}…` : folder.name;

    return {
      folderId: folder.id,
      subject: folder.name,
      shortName,
      notes,
      flashcards,
      quizzes,
    };
  });
}

export function searchNotes(
  notes: NoteItem[],
  folders: SubjectFolder[],
  query: string
): Array<{ note: NoteItem; folderName: string; snippet: string }> {
  const trimmed = query.trim().toLowerCase();
  const folderMap = new Map(folders.map((f) => [f.id, f.name]));

  const results = notes
    .filter((note) => {
      if (!trimmed) return true;
      const folderName = (folderMap.get(note.folderId) ?? '').toLowerCase();
      return (
        note.title.toLowerCase().includes(trimmed) ||
        note.unit.toLowerCase().includes(trimmed) ||
        folderName.includes(trimmed) ||
        note.content.toLowerCase().includes(trimmed)
      );
    })
    .map((note) => {
      const folderName = folderMap.get(note.folderId) ?? 'General';
      const plain = note.content
        .replace(/```[\s\S]*?```/g, ' ')
        .replace(/[#>*`]/g, '')
        .replace(/\s+/g, ' ')
        .trim();

      let snippet = plain.slice(0, 110);
      if (trimmed) {
        const idx = plain.toLowerCase().indexOf(trimmed);
        if (idx > 24) {
          snippet = `…${plain.slice(Math.max(0, idx - 24), idx + 86)}`;
        }
      }
      if (snippet.length < plain.length) snippet += '…';

      return { note, folderName, snippet };
    })
    .sort((a, b) => {
      if (!trimmed) return 0;
      const aTitle = a.note.title.toLowerCase().includes(trimmed) ? 1 : 0;
      const bTitle = b.note.title.toLowerCase().includes(trimmed) ? 1 : 0;
      return bTitle - aTitle;
    });

  return results;
}

export function gradeQuizSession(
  questions: QuizQuestion[],
  selectedAnswers: Record<string, number>
): { score: number; total: number; percentage: number } {
  const total = questions.length;
  if (total === 0) return { score: 0, total: 0, percentage: 0 };

  let score = 0;
  for (const q of questions) {
    if (selectedAnswers[q.id] === q.correctIndex) {
      score += 1;
    }
  }
  const percentage = Math.round((score / total) * 100);
  return { score, total, percentage };
}

export function filterFlashcardsByFolder(
  flashcards: FlashcardItem[],
  folderId: string
): FlashcardItem[] {
  if (folderId === 'all') return flashcards;
  return flashcards.filter((c) => c.folderId === folderId);
}

export function computeFlashcardProgress(cards: FlashcardItem[]): {
  mastered: number;
  learning: number;
  total: number;
  percent: number;
} {
  const total = cards.length;
  const mastered = cards.filter((c) => c.mastered).length;
  const learning = total - mastered;
  const percent = total > 0 ? Math.round((mastered / total) * 100) : 0;
  return { mastered, learning, total, percent };
}

export function pickDiagramTypeForTopic(text: string): DiagramType {
  const lower = text.toLowerCase();
  if (/(neural|deep learning|machine learning|backprop|attention|transformer|perceptron)/.test(lower)) {
    return 'neural-network';
  }
  if (/(osi|network|tcp|udp|http|\bip\b|protocol|routing|packet|encapsulation)/.test(lower)) {
    return 'osi-layers';
  }
  if (/(process|thread|scheduler|deadlock|state|mutex|kernel|\bos\b|operating)/.test(lower)) {
    return 'os-process-states';
  }
  if (/(tree|graph|avl|bst|heap|b\+|index|algorithm|sort|search|traversal)/.test(lower)) {
    return 'dsa-tree';
  }
  return 'system-pipeline';
}

export function parseMarkdownBlocks(markdown: string): MarkdownBlock[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const language = trimmed.slice(3).trim() || 'code';
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++; // consume closing ```
      blocks.push({
        type: 'code',
        language,
        content: codeLines.join('\n'),
      });
      continue;
    }

    // Headings
    if (trimmed.startsWith('### ')) {
      blocks.push({ type: 'h3', content: trimmed.slice(4).trim() });
      i++;
      continue;
    }
    if (trimmed.startsWith('## ')) {
      blocks.push({ type: 'h2', content: trimmed.slice(3).trim() });
      i++;
      continue;
    }
    if (trimmed.startsWith('# ')) {
      blocks.push({ type: 'h1', content: trimmed.slice(2).trim() });
      i++;
      continue;
    }

    // Callout or Formula block (> [!FORMULA] / > [!NOTE] / > ...)
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      let kind: 'formula' | 'callout' = 'callout';
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        const raw = lines[i].trim().replace(/^>\s?/, '');
        if (/^\[!FORMULA\]/i.test(raw)) {
          kind = 'formula';
        } else if (/^\[!NOTE\]/i.test(raw)) {
          kind = 'callout';
        } else {
          quoteLines.push(raw);
        }
        i++;
      }
      blocks.push({
        type: kind,
        content: quoteLines.join('\n').trim(),
      });
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i++;
      }
      blocks.push({ type: 'list', content: '', items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push({ type: 'ordered-list', content: '', items });
      continue;
    }

    // Paragraph
    const paraLines: string[] = [trimmed];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('>') &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: 'paragraph', content: paraLines.join(' ') });
  }

  return blocks;
}

export function buildLocalSyllabusPayload(rawText: string): GeneratedSyllabusPayload {
  const lines = rawText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  let subjectName = 'Engineering Systems';
  let courseCode = 'ENG-301';

  const firstLine = lines[0] ?? '';
  const courseMatch = firstLine.match(/^(?:course|subject)\s*:\s*(.+)$/i);
  const rawTitle = courseMatch ? courseMatch[1].trim() : firstLine;
  const codeMatch = rawTitle.match(/\(([A-Z]{2,5}[- ]?\d{2,4})\)/i);
  if (codeMatch) {
    courseCode = codeMatch[1].toUpperCase();
    subjectName = rawTitle.replace(codeMatch[0], '').trim() || subjectName;
  } else if (rawTitle && !/^unit\s*\d/i.test(rawTitle)) {
    subjectName = rawTitle.slice(0, 60);
  }

  // Extract units
  const unitsParsed: Array<{ unit: string; title: string; details: string[] }> = [];
  for (const line of lines) {
    const unitMatch = line.match(/^(unit\s*\d+|module\s*\d+|chapter\s*\d+|week\s*\d+)\s*[:\-–]\s*(.+)$/i);
    if (unitMatch) {
      unitsParsed.push({
        unit: unitMatch[1].replace(/^./, (c) => c.toUpperCase()),
        title: unitMatch[2].trim(),
        details: [],
      });
    } else if (unitsParsed.length > 0 && /^[-•*]/.test(line)) {
      unitsParsed[unitsParsed.length - 1].details.push(line.replace(/^[-•*]\s*/, '').trim());
    }
  }

  if (unitsParsed.length === 0) {
    unitsParsed.push(
      {
        unit: 'Unit 1',
        title: `${subjectName} Foundations & Models`,
        details: ['Core abstractions, boundary invariants, and baseline complexity analysis'],
      },
      {
        unit: 'Unit 2',
        title: `${subjectName} Architecture & Algorithms`,
        details: ['Throughput optimization, data layout, and state transitions'],
      }
    );
  }

  const units = unitsParsed.slice(0, 5).map((u) => {
    const diagramType = pickDiagramTypeForTopic(`${subjectName} ${u.title} ${u.details.join(' ')}`);
    const topicsBullets =
      u.details.length > 0
        ? u.details.map((d) => `- **Topic Focus**: ${d}`).join('\n')
        : `- **Core Principle**: Structural decomposition and deterministic behavior in ${u.title}.`;

    const content = `## Architectural Overview

This unit covers **${u.title}** as part of **${subjectName}**. Understanding the formal constraints and performance trade-offs here is critical for both system design and exam derivations.

${topicsBullets}

> [!FORMULA]
> System Efficiency: η = Useful_Throughput / Peak_Capacity
> Latency Bound: T_total = T_compute + T_overhead + T_wait

## Reference Implementation Pattern

\`\`\`ts
interface UnitState {
  unit: string;
  throughput: number;
  latencyMs: number;
}

function evaluateDesign(metrics: UnitState): number {
  const safeLatency = Math.max(metrics.latencyMs, 0.1);
  return Number((metrics.throughput / safeLatency).toFixed(3));
}
\`\`\`

> [!NOTE]
> Review the diagram below alongside the key formulas when preparing for problem sets or technical interviews on ${u.title}.`;

    return {
      unit: u.unit,
      title: u.title,
      content,
      diagramType,
      diagramTitle: `${u.title} — Technical Architecture`,
      diagramCaption: `Auto-structured engineering visual mapped for ${u.unit} of ${subjectName}.`,
    };
  });

  const flashcards = units.map((u) => ({
    front: `What are the core engineering trade-offs addressed in ${u.unit}: ${u.title}?`,
    back: `${u.title} balances correctness invariants, latency bounds, and resource utilization within ${subjectName}.`,
    formula: 'T_total = T_compute + T_overhead + T_wait',
  }));

  const quizzes = units.map((u, idx) => ({
    question: `In ${subjectName} (${u.unit}), which factor directly dominates end-to-end latency in ${u.title}?`,
    options: [
      'Combined compute, synchronization overhead, and queueing wait time',
      'Static file naming conventions during compilation',
      'Source code comment density in implementation files',
      'Display refresh rate of the developer monitor',
    ],
    correctIndex: 0,
    explanation: `In ${u.title} (Unit ${idx + 1}), performance is bounded by compute cost, protocol/system overhead, and queueing/wait delays.`,
  }));

  return {
    subjectName,
    courseCode,
    description: `Auto-organized syllabus workspace for ${subjectName} with ${units.length} structured engineering units.`,
    units,
    flashcards,
    quizzes,
  };
}

export function applyGeneratedSyllabusToWorkspace(
  state: WorkspaceState,
  payload: GeneratedSyllabusPayload
): { nextState: WorkspaceState; newFolderId: string; firstNoteId: string } {
  const now = new Date().toISOString();
  const stamp = Date.now();
  const folderId = `folder-${stamp}`;

  const newFolder: SubjectFolder = {
    id: folderId,
    name: payload.subjectName,
    code: payload.courseCode || 'ENG-400',
    description: payload.description,
    createdAt: now,
  };

  const newNotes: NoteItem[] = payload.units.map((u, i) => ({
    id: `note-${stamp}-${i + 1}`,
    folderId,
    unit: u.unit,
    title: u.title,
    content: u.content,
    isFavorite: false,
    diagram: {
      type: u.diagramType,
      title: u.diagramTitle,
      caption: u.diagramCaption,
    },
    createdAt: now,
    updatedAt: now,
  }));

  const newFlashcards: FlashcardItem[] = payload.flashcards.map((fc, i) => ({
    id: `fc-${stamp}-${i + 1}`,
    folderId,
    noteId: newNotes[i % newNotes.length]?.id,
    front: fc.front,
    back: fc.back,
    formula: fc.formula,
    mastered: false,
    createdAt: now,
  }));

  const newQuizzes: QuizQuestion[] = payload.quizzes.map((q, i) => ({
    id: `q-${stamp}-${i + 1}`,
    folderId,
    question: q.question,
    options: q.options,
    correctIndex: q.correctIndex,
    explanation: q.explanation,
  }));

  const nextState: WorkspaceState = {
    ...state,
    folders: [...state.folders, newFolder],
    notes: [...newNotes, ...state.notes],
    flashcards: [...newFlashcards, ...state.flashcards],
    quizzes: [...newQuizzes, ...state.quizzes],
  };

  return {
    nextState,
    newFolderId: folderId,
    firstNoteId: newNotes[0]?.id ?? '',
  };
}

export function formatRelativeDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

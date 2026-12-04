export type ThemeMode = 'light' | 'dark';

export type ActiveView =
  | 'dashboard'
  | 'note'
  | 'favorites'
  | 'flashcards'
  | 'quiz';

export type DiagramType =
  | 'osi-layers'
  | 'os-process-states'
  | 'system-pipeline'
  | 'neural-network'
  | 'dsa-tree';

export interface DiagramSpec {
  type: DiagramType;
  title: string;
  caption: string;
  customNodes?: string[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export interface SubjectFolder {
  id: string;
  name: string;
  code: string;
  description: string;
  createdAt: string;
}

export interface NoteItem {
  id: string;
  folderId: string;
  unit: string;
  title: string;
  content: string;
  isFavorite: boolean;
  diagram: DiagramSpec | null;
  updatedAt: string;
  createdAt: string;
}

export interface FlashcardItem {
  id: string;
  folderId: string;
  noteId?: string;
  front: string;
  back: string;
  formula?: string;
  mastered: boolean;
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  folderId: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  folderId: string; // 'all' or specific folder id
  score: number;
  total: number;
  percentage: number;
  completedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  noteId?: string | null;
  timestamp: string;
}

export interface WorkspaceState {
  folders: SubjectFolder[];
  notes: NoteItem[];
  flashcards: FlashcardItem[];
  quizzes: QuizQuestion[];
  quizAttempts: QuizAttempt[];
  chatHistory: ChatMessage[];
}

export interface SyllabusPreset {
  id: string;
  subjectName: string;
  courseCode: string;
  syllabusText: string;
}

export interface GeneratedSyllabusPayload {
  subjectName: string;
  courseCode: string;
  description: string;
  units: Array<{
    unit: string;
    title: string;
    content: string;
    diagramType: DiagramType;
    diagramTitle: string;
    diagramCaption: string;
  }>;
  flashcards: Array<{
    front: string;
    back: string;
    formula?: string;
  }>;
  quizzes: Array<{
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
}

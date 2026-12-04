import { INITIAL_WORKSPACE_STATE } from '../data/seedData';
import { ThemeMode, UserProfile, WorkspaceState } from '../types/norik';

const KEYS = {
  WORKSPACE: 'norik_workspace_v1',
  USER: 'norik_user_v1',
  THEME: 'norik_theme_v1',
} as const;

export function loadWorkspaceState(): WorkspaceState {
  try {
    const raw = localStorage.getItem(KEYS.WORKSPACE);
    if (!raw) return INITIAL_WORKSPACE_STATE;
    const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
    if (!Array.isArray(parsed.folders) || !Array.isArray(parsed.notes)) {
      return INITIAL_WORKSPACE_STATE;
    }
    return {
      folders: parsed.folders,
      notes: parsed.notes,
      flashcards: Array.isArray(parsed.flashcards)
        ? parsed.flashcards
        : INITIAL_WORKSPACE_STATE.flashcards,
      quizzes: Array.isArray(parsed.quizzes)
        ? parsed.quizzes
        : INITIAL_WORKSPACE_STATE.quizzes,
      quizAttempts: Array.isArray(parsed.quizAttempts)
        ? parsed.quizAttempts
        : INITIAL_WORKSPACE_STATE.quizAttempts,
      chatHistory: Array.isArray(parsed.chatHistory)
        ? parsed.chatHistory
        : INITIAL_WORKSPACE_STATE.chatHistory,
    };
  } catch {
    return INITIAL_WORKSPACE_STATE;
  }
}

export function saveWorkspaceState(state: WorkspaceState): void {
  try {
    localStorage.setItem(KEYS.WORKSPACE, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetWorkspaceStorage(): WorkspaceState {
  try {
    localStorage.setItem(KEYS.WORKSPACE, JSON.stringify(INITIAL_WORKSPACE_STATE));
  } catch {
    // Ignore storage errors
  }
  return INITIAL_WORKSPACE_STATE;
}

export function loadUserSession(): UserProfile | null {
  try {
    const raw = localStorage.getItem(KEYS.USER);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserProfile;
    return parsed?.email ? parsed : null;
  } catch {
    return null;
  }
}

export function saveUserSession(user: UserProfile | null): void {
  try {
    if (!user) {
      localStorage.removeItem(KEYS.USER);
    } else {
      localStorage.setItem(KEYS.USER, JSON.stringify(user));
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadThemeMode(): ThemeMode {
  try {
    const saved = localStorage.getItem(KEYS.THEME);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore
  }
  return 'light';
}

export function saveThemeMode(theme: ThemeMode): void {
  try {
    localStorage.setItem(KEYS.THEME, theme);
  } catch {
    // Ignore
  }
}

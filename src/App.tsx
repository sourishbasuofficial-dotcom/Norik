import { useEffect, useState } from 'react';
import { Menu, MessageSquare, Search } from 'lucide-react';
import { AiTutorDrawer } from './components/AiTutorDrawer';
import { AuthScreen } from './components/AuthScreen';
import { DashboardView } from './components/DashboardView';
import { FavoritesView } from './components/FavoritesView';
import { FlashcardsView } from './components/FlashcardsView';
import { NoteWorkspace } from './components/NoteWorkspace';
import { QuizView } from './components/QuizView';
import { SearchModal } from './components/SearchModal';
import { SettingsModal } from './components/SettingsModal';
import { Sidebar } from './components/Sidebar';
import { SyllabusModal } from './components/SyllabusModal';
import { DEMO_USER, INITIAL_WORKSPACE_STATE } from './data/seedData';
import {
  ActiveView,
  ChatMessage,
  FlashcardItem,
  GeneratedSyllabusPayload,
  NoteItem,
  QuizAttempt,
  QuizQuestion,
  ThemeMode,
  UserProfile,
  WorkspaceState,
} from './types/norik';
import {
  loadThemeMode,
  loadUserSession,
  loadWorkspaceState,
  resetWorkspaceStorage,
  saveThemeMode,
  saveUserSession,
  saveWorkspaceState,
} from './utils/storage';
import { applyGeneratedSyllabusToWorkspace } from './utils/workspaceLogic';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadThemeMode());
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = loadUserSession();
    if (saved) return saved;
    if (
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('autostart') === '1'
    ) {
      return DEMO_USER;
    }
    return null;
  });

  const [workspace, setWorkspace] = useState<WorkspaceState>(() => loadWorkspaceState());
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [activeNoteId, setActiveNoteId] = useState<string | null>(
    () => loadWorkspaceState().notes[0]?.id ?? null
  );

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [syllabusModalOpen, setSyllabusModalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  // Sync Tailwind v4 dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemeMode(theme);
  }, [theme]);

  // Persist workspace to localStorage on every state mutation
  useEffect(() => {
    saveWorkspaceState(workspace);
  }, [workspace]);

  // Persist user session
  useEffect(() => {
    saveUserSession(user);
  }, [user]);

  // Global Cmd/Ctrl + K search shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (user) {
          setSearchOpen((prev) => !prev);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [user]);

  const showBanner = (msg: string) => {
    setBannerMessage(msg);
    window.setTimeout(() => {
      setBannerMessage((curr) => (curr === msg ? null : curr));
    }, 4000);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleAuthenticate = (profile: UserProfile) => {
    setUser(profile);
    setActiveView('dashboard');
  };

  const handleSignOut = () => {
    setUser(null);
    setTutorOpen(false);
    setMobileSidebarOpen(false);
  };

  const handleSelectNote = (noteId: string) => {
    setActiveNoteId(noteId);
    setActiveView('note');
  };

  const handleCreateFolder = (name: string, code: string) => {
    const newFolder = {
      id: `folder-${Date.now()}`,
      name,
      code,
      description: `Custom engineering folder for ${name}.`,
      createdAt: new Date().toISOString(),
    };
    setWorkspace((prev) => ({
      ...prev,
      folders: [...prev.folders, newFolder],
    }));
    showBanner(`Created subject folder "${name}".`);
  };

  const handleCreateNoteInFolder = (folderId: string) => {
    const folderNotesCount = workspace.notes.filter((n) => n.folderId === folderId).length;
    const now = new Date().toISOString();
    const newNote: NoteItem = {
      id: `note-${Date.now()}`,
      folderId,
      unit: `Unit ${folderNotesCount + 1}`,
      title: `Unit ${folderNotesCount + 1} Engineering Notes`,
      content: `## Architectural Overview\n\nOutline the key definitions, invariants, and trade-offs for this unit.\n\n> [!FORMULA]\n> Efficiency = Useful_Output / Total_Input\n\n## Pseudocode & Implementation\n\n\`\`\`ts\nfunction solve(input: number): number {\n  return input;\n}\n\`\`\``,
      isFavorite: false,
      diagram: {
        type: 'system-pipeline',
        title: `Unit ${folderNotesCount + 1} — System Architecture`,
        caption: 'Use AI Diagram to cycle or generate a diagram tailored to this note.',
      },
      createdAt: now,
      updatedAt: now,
    };

    setWorkspace((prev) => ({
      ...prev,
      notes: [newNote, ...prev.notes],
    }));
    setActiveNoteId(newNote.id);
    setActiveView('note');
  };

  const handleUpdateNote = (noteId: string, patch: Partial<NoteItem>) => {
    setWorkspace((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === noteId
          ? { ...n, ...patch, updatedAt: new Date().toISOString() }
          : n
      ),
    }));
  };

  const handleToggleFavorite = (noteId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === noteId ? { ...n, isFavorite: !n.isFavorite } : n
      ),
    }));
  };

  const handleDeleteNote = (noteId: string) => {
    setWorkspace((prev) => {
      const remaining = prev.notes.filter((n) => n.id !== noteId);
      if (activeNoteId === noteId) {
        const nextNote = remaining[0] ?? null;
        setActiveNoteId(nextNote ? nextNote.id : null);
        if (!nextNote && activeView === 'note') {
          setActiveView('dashboard');
        }
      }
      return { ...prev, notes: remaining };
    });
    showBanner('Note removed from workspace.');
  };

  const handleSyllabusGenerated = (
    payload: GeneratedSyllabusPayload,
    usedGemini: boolean
  ) => {
    const { nextState, firstNoteId } = applyGeneratedSyllabusToWorkspace(
      workspace,
      payload
    );
    setWorkspace(nextState);
    if (firstNoteId) {
      setActiveNoteId(firstNoteId);
      setActiveView('note');
    }
    showBanner(
      usedGemini
        ? `Gemini created "${payload.subjectName}" with ${payload.units.length} unit notes, diagrams, flashcards, and quiz items.`
        : `Created "${payload.subjectName}" with ${payload.units.length} auto-organized unit notes, diagrams, flashcards, and quizzes.`
    );
  };

  const handleToggleFlashcardMastered = (cardId: string, mastered: boolean) => {
    setWorkspace((prev) => ({
      ...prev,
      flashcards: prev.flashcards.map((c) =>
        c.id === cardId ? { ...c, mastered } : c
      ),
    }));
  };

  const handleAddFlashcards = (cards: Omit<FlashcardItem, 'id' | 'createdAt'>[]) => {
    const now = new Date().toISOString();
    const stamp = Date.now();
    const hydrated: FlashcardItem[] = cards.map((c, idx) => ({
      ...c,
      id: `fc-${stamp}-${idx + 1}`,
      createdAt: now,
    }));
    setWorkspace((prev) => ({
      ...prev,
      flashcards: [...hydrated, ...prev.flashcards],
    }));
  };

  const handleRecordQuizAttempt = (attempt: Omit<QuizAttempt, 'id'>) => {
    const record: QuizAttempt = {
      ...attempt,
      id: `attempt-${Date.now()}`,
    };
    setWorkspace((prev) => ({
      ...prev,
      quizAttempts: [record, ...prev.quizAttempts],
    }));
  };

  const handleAddQuizQuestions = (questions: Omit<QuizQuestion, 'id'>[]) => {
    const stamp = Date.now();
    const hydrated: QuizQuestion[] = questions.map((q, idx) => ({
      ...q,
      id: `q-${stamp}-${idx + 1}`,
    }));
    setWorkspace((prev) => ({
      ...prev,
      quizzes: [...hydrated, ...prev.quizzes],
    }));
  };

  const handleAppendChatMessage = (msg: Omit<ChatMessage, 'id'>) => {
    const nextMsg: ChatMessage = {
      ...msg,
      id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setWorkspace((prev) => ({
      ...prev,
      chatHistory: [...prev.chatHistory, nextMsg],
    }));
  };

  const handleClearChatHistory = () => {
    setWorkspace((prev) => ({
      ...prev,
      chatHistory: INITIAL_WORKSPACE_STATE.chatHistory,
    }));
  };

  const handleResetWorkspace = () => {
    const fresh = resetWorkspaceStorage();
    setWorkspace(fresh);
    setActiveNoteId(fresh.notes[0]?.id ?? null);
    setActiveView('dashboard');
    showBanner('Workspace restored to pre-seeded engineering subjects.');
  };

  if (!user) {
    return (
      <AuthScreen
        theme={theme}
        onToggleTheme={toggleTheme}
        onAuthenticate={handleAuthenticate}
      />
    );
  }

  const activeNote = workspace.notes.find((n) => n.id === activeNoteId) ?? null;
  const activeFolder = activeNote
    ? workspace.folders.find((f) => f.id === activeNote.folderId) ?? null
    : null;

  const breadcrumbLabel = (() => {
    if (activeView === 'note' && activeNote) {
      return `${activeFolder?.name ?? 'Subject'} / ${activeNote.unit} / ${activeNote.title}`;
    }
    if (activeView === 'favorites') return 'Norik / Favorites';
    if (activeView === 'flashcards') return 'Norik / AI Flashcards';
    if (activeView === 'quiz') return 'Norik / Engineering Quiz';
    return 'Norik / Dashboard';
  })();

  return (
    <div className="min-h-screen flex bg-white dark:bg-[#191919] text-[#1f1f1d] dark:text-[#ebebea]">
      {/* Left Navigation Sidebar */}
      <Sidebar
        user={user}
        folders={workspace.folders}
        notes={workspace.notes}
        activeView={activeView}
        activeNoteId={activeNoteId}
        theme={theme}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onSelectView={(view) => setActiveView(view)}
        onSelectNote={handleSelectNote}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenSyllabusModal={() => setSyllabusModalOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onCreateFolder={handleCreateFolder}
        onCreateNoteInFolder={handleCreateNoteInFolder}
        onDeleteNote={handleDeleteNote}
        onToggleTheme={toggleTheme}
        onSignOut={handleSignOut}
      />

      {/* Right Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Contextual Workspace Header */}
        <header className="h-14 sticky top-0 z-20 px-4 sm:px-6 border-b border-[#e8e8e6] dark:border-[#2a2a2a] bg-white/95 dark:bg-[#191919]/95 backdrop-blur-xs flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open navigation sidebar"
              className="lg:hidden p-1.5 rounded-md hover:bg-[#f2f2ef] dark:hover:bg-[#2a2a2a] cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-xs sm:text-[13px] text-[#5c5c57] dark:text-[#a8a8a2] truncate">
              {breadcrumbLabel}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open global search"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md border border-[#e5e5e2] dark:border-[#323232] bg-[#fbfbfa] dark:bg-[#222222] text-[#5c5c57] dark:text-[#a8a8a2] hover:text-[#1f1f1d] dark:hover:text-[#f5f5f4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Search</span>
            </button>

            <button
              type="button"
              onClick={() => setTutorOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#dededc] dark:border-[#343434] bg-white dark:bg-[#242424] text-[#1f1f1d] dark:text-[#ebebea] hover:bg-[#f2f2ef] dark:hover:bg-[#2f2f2f] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>AI Tutor</span>
            </button>
          </div>
        </header>

        {/* Optional Workspace Feedback Banner */}
        {bannerMessage && (
          <div
            role="status"
            className="px-6 py-2.5 text-xs border-b border-[#e8e8e6] dark:border-[#2c2c2c] bg-[#f7f7f5] dark:bg-[#222222] text-[#2f2f2c] dark:text-[#d8d8d4]"
          >
            {bannerMessage}
          </div>
        )}

        {/* Active Page Canvas */}
        <main className="flex-1 min-w-0">
          {activeView === 'dashboard' && (
            <DashboardView
              user={user}
              workspace={workspace}
              theme={theme}
              onSelectNote={handleSelectNote}
              onSelectView={setActiveView}
              onOpenSyllabusModal={() => setSyllabusModalOpen(true)}
              onCreateNoteInFolder={handleCreateNoteInFolder}
              onToggleFavorite={handleToggleFavorite}
            />
          )}

          {activeView === 'note' && activeNote && (
            <NoteWorkspace
              key={activeNote.id}
              note={activeNote}
              folder={activeFolder ?? undefined}
              onUpdateNote={handleUpdateNote}
              onToggleFavorite={handleToggleFavorite}
              onDeleteNote={handleDeleteNote}
            />
          )}

          {activeView === 'note' && !activeNote && (
            <div className="max-w-xl mx-auto px-6 py-20 text-center space-y-3">
              <h1 className="text-lg font-semibold">Select or create an engineering note</h1>
              <p className="text-xs text-[#6f6f6a] dark:text-[#9b9b96]">
                Choose a note from the Subject Folders sidebar or import a syllabus to generate a
                complete set of unit notes.
              </p>
              <button
                type="button"
                onClick={() => setActiveView('dashboard')}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#1f1f1d] dark:bg-[#ebebea] text-white dark:text-[#191919] cursor-pointer"
              >
                Back to Dashboard
              </button>
            </div>
          )}

          {activeView === 'favorites' && (
            <FavoritesView
              notes={workspace.notes}
              folders={workspace.folders}
              onSelectNote={handleSelectNote}
              onToggleFavorite={handleToggleFavorite}
            />
          )}

          {activeView === 'flashcards' && (
            <FlashcardsView
              flashcards={workspace.flashcards}
              folders={workspace.folders}
              notes={workspace.notes}
              activeNoteId={activeNoteId}
              onToggleMastered={handleToggleFlashcardMastered}
              onAddFlashcards={handleAddFlashcards}
            />
          )}

          {activeView === 'quiz' && (
            <QuizView
              quizzes={workspace.quizzes}
              quizAttempts={workspace.quizAttempts}
              folders={workspace.folders}
              notes={workspace.notes}
              onRecordAttempt={handleRecordQuizAttempt}
              onAddQuizQuestions={handleAddQuizQuestions}
            />
          )}
        </main>
      </div>

      {/* Overlays, Modals & Slide-Over Tutor */}
      <AiTutorDrawer
        open={tutorOpen}
        onClose={() => setTutorOpen(false)}
        activeNote={activeNote}
        activeFolder={activeFolder}
        messages={workspace.chatHistory}
        onAppendMessage={handleAppendChatMessage}
        onClearHistory={handleClearChatHistory}
      />

      <SyllabusModal
        open={syllabusModalOpen}
        onClose={() => setSyllabusModalOpen(false)}
        onSyllabusGenerated={handleSyllabusGenerated}
      />

      <SearchModal
        open={searchOpen}
        notes={workspace.notes}
        folders={workspace.folders}
        onClose={() => setSearchOpen(false)}
        onSelectNote={handleSelectNote}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onResetWorkspace={handleResetWorkspace}
      />
    </div>
  );
}

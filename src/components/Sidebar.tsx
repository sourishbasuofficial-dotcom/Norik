import React, { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  FileText,
  Folder,
  FolderPlus,
  GraduationCap,
  LayoutDashboard,
  Layers,
  LogOut,
  Moon,
  Plus,
  Search,
  Settings,
  Star,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ActiveView,
  NoteItem,
  SubjectFolder,
  ThemeMode,
  UserProfile,
} from '../types/norik';

interface SidebarProps {
  user: UserProfile;
  folders: SubjectFolder[];
  notes: NoteItem[];
  activeView: ActiveView;
  activeNoteId: string | null;
  theme: ThemeMode;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectView: (view: ActiveView) => void;
  onSelectNote: (noteId: string) => void;
  onOpenSearch: () => void;
  onOpenSyllabusModal: () => void;
  onOpenSettings: () => void;
  onCreateFolder: (name: string, code: string) => void;
  onCreateNoteInFolder: (folderId: string) => void;
  onDeleteNote: (noteId: string) => void;
  onToggleTheme: () => void;
  onSignOut: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  user,
  folders,
  notes,
  activeView,
  activeNoteId,
  theme,
  mobileOpen,
  onCloseMobile,
  onSelectView,
  onSelectNote,
  onOpenSearch,
  onOpenSyllabusModal,
  onOpenSettings,
  onCreateFolder,
  onCreateNoteInFolder,
  onDeleteNote,
  onToggleTheme,
  onSignOut,
}) => {
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    folders.forEach((f) => {
      initial[f.id] = true;
    });
    return initial;
  });
  const [isAddingFolder, setIsAddingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderCode, setNewFolderCode] = useState('');

  const favoriteCount = notes.filter((n) => n.isFavorite).length;

  const toggleFolder = (folderId: string) => {
    setExpandedFolders((prev) => ({
      ...prev,
      [folderId]: prev[folderId] === undefined ? false : !prev[folderId],
    }));
  };

  const handleAddFolderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    onCreateFolder(trimmed, newFolderCode.trim() || 'ENG-101');
    setNewFolderName('');
    setNewFolderCode('');
    setIsAddingFolder(false);
  };

  const navItems: Array<{
    id: ActiveView;
    label: string;
    icon: React.ReactNode;
    meta?: string;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'favorites',
      label: 'Favorites',
      icon: <Star className="w-4 h-4" />,
      meta: favoriteCount > 0 ? String(favoriteCount) : undefined,
    },
    { id: 'flashcards', label: 'Flashcards', icon: <Layers className="w-4 h-4" /> },
    { id: 'quiz', label: 'Quizzes', icon: <GraduationCap className="w-4 h-4" /> },
  ];

  const sidebarContent = (
    <aside className="h-full w-[268px] flex flex-col bg-[#f7f7f5] dark:bg-[#202020] border-r border-[#e8e8e6] dark:border-[#2e2e2e] text-[#37352f] dark:text-[#d4d4d0] select-none">
      {/* Workspace Brand */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-[#e8e8e6] dark:border-[#2e2e2e] shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelectView('dashboard');
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
        >
          <div className="w-6 h-6 rounded-md bg-[#1f1f1d] dark:bg-[#ebebea] text-white dark:text-[#191919] flex items-center justify-center shrink-0">
            <BookOpen className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-[#1f1f1d] dark:text-[#f5f5f4] truncate leading-tight">
              Norik
            </div>
            <div className="text-[11px] text-[#787774] dark:text-[#8f8f8a] truncate leading-tight">
              {user.name}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className="lg:hidden p-1.5 rounded-md hover:bg-[#ebebea] dark:hover:bg-[#2d2d2d] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Quick actions: Search & Upload Syllabus */}
      <div className="px-3 pt-3 pb-2 space-y-1.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            onOpenSearch();
            onCloseMobile();
          }}
          className="w-full px-2.5 py-1.5 rounded-md border border-[#e5e5e2] dark:border-[#323232] bg-white dark:bg-[#191919] hover:bg-[#f2f2ef] dark:hover:bg-[#262626] flex items-center justify-between text-xs text-[#6f6f6a] dark:text-[#9b9b96] transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <Search className="w-3.5 h-3.5" />
            <span>Search notes…</span>
          </span>
          <kbd className="font-mono text-[10px] text-[#8a8a84] dark:text-[#7c7c77]">⌘K</kbd>
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenSyllabusModal();
            onCloseMobile();
          }}
          className="w-full px-2.5 py-2 rounded-md bg-[#1f1f1d] dark:bg-[#ebebea] text-white dark:text-[#191919] hover:opacity-90 flex items-center justify-center gap-2 text-xs font-medium transition-opacity cursor-pointer whitespace-nowrap"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Upload Syllabus</span>
        </button>
      </div>

      {/* Scrollable Navigation + Subject Tree */}
      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-5">
        {/* Core Views */}
        <nav aria-label="Workspace navigation" className="space-y-0.5">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectView(item.id);
                  onCloseMobile();
                }}
                className={`w-full px-2.5 py-1.5 rounded-md flex items-center justify-between text-[13px] transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#e9e9e6] dark:bg-[#2e2e2e] text-[#1f1f1d] dark:text-[#f5f5f4] font-medium'
                    : 'text-[#52524e] dark:text-[#a8a8a2] hover:bg-[#efefec] dark:hover:bg-[#292929]'
                }`}
              >
                <span className="inline-flex items-center gap-2.5 truncate">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {item.meta && (
                  <span className="text-[11px] font-mono tabular-nums text-[#787774] dark:text-[#8f8f8a]">
                    {item.meta}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Subject Folders Tree */}
        <div>
          <div className="px-2.5 mb-1.5 flex items-center justify-between">
            <span className="text-[11px] font-medium text-[#787774] dark:text-[#8f8f8a]">
              Subject Folders
            </span>
            <button
              type="button"
              onClick={() => setIsAddingFolder((v) => !v)}
              aria-label="Create new subject folder"
              title="New subject folder"
              className="p-1 rounded hover:bg-[#e9e9e6] dark:hover:bg-[#2e2e2e] text-[#6f6f6a] dark:text-[#9b9b96] transition-colors cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5" />
            </button>
          </div>

          {isAddingFolder && (
            <form
              onSubmit={handleAddFolderSubmit}
              className="mx-1.5 mb-2.5 p-2.5 rounded-lg border border-[#dededc] dark:border-[#343434] bg-white dark:bg-[#191919] space-y-2"
            >
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Subject name (e.g. Signals)"
                aria-label="New subject folder name"
                autoFocus
                className="w-full px-2 py-1 text-xs rounded border border-[#e5e5e2] dark:border-[#343434] bg-[#fbfbfa] dark:bg-[#222222] text-[#1f1f1d] dark:text-[#ebebea] focus:outline-none focus:border-[#2563eb]"
              />
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={newFolderCode}
                  onChange={(e) => setNewFolderCode(e.target.value)}
                  placeholder="Code (EE-204)"
                  aria-label="Course code"
                  className="flex-1 min-w-0 px-2 py-1 text-xs font-mono rounded border border-[#e5e5e2] dark:border-[#343434] bg-[#fbfbfa] dark:bg-[#222222] text-[#1f1f1d] dark:text-[#ebebea] focus:outline-none focus:border-[#2563eb]"
                />
                <button
                  type="submit"
                  className="px-2.5 py-1 text-xs font-medium rounded bg-[#1f1f1d] dark:bg-[#ebebea] text-white dark:text-[#191919] cursor-pointer"
                >
                  Add
                </button>
              </div>
            </form>
          )}

          <div className="space-y-1">
            {folders.map((folder) => {
              const folderNotes = notes.filter((n) => n.folderId === folder.id);
              const isExpanded = expandedFolders[folder.id] !== false;

              return (
                <div key={folder.id}>
                  <div className="group flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-[#efefec] dark:hover:bg-[#292929] transition-colors">
                    <button
                      type="button"
                      onClick={() => toggleFolder(folder.id)}
                      aria-expanded={isExpanded}
                      className="flex-1 flex items-center gap-1.5 min-w-0 text-left text-[13px] font-medium text-[#2f2f2c] dark:text-[#e3e3df] cursor-pointer"
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5 shrink-0 text-[#787774]" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#787774]" />
                      )}
                      <Folder className="w-3.5 h-3.5 shrink-0 text-[#787774] dark:text-[#969690]" />
                      <span className="truncate">{folder.name}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setExpandedFolders((prev) => ({ ...prev, [folder.id]: true }));
                        onCreateNoteInFolder(folder.id);
                        onCloseMobile();
                      }}
                      aria-label={`Add note in ${folder.name}`}
                      title={`New note in ${folder.name}`}
                      className="p-1 rounded opacity-70 group-hover:opacity-100 hover:bg-[#e2e2df] dark:hover:bg-[#363636] text-[#6f6f6a] dark:text-[#a1a19c] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="pl-5 pr-1 mt-0.5 space-y-0.5">
                      {folderNotes.length === 0 ? (
                        <div className="px-2.5 py-1 text-[11px] text-[#8a8a84] dark:text-[#787872]">
                          No notes yet
                        </div>
                      ) : (
                        folderNotes.map((note) => {
                          const selected =
                            activeView === 'note' && activeNoteId === note.id;
                          return (
                            <div
                              key={note.id}
                              className={`group flex items-center justify-between gap-1 rounded-md px-2 py-1.5 transition-colors ${
                                selected
                                  ? 'bg-[#e9e9e6] dark:bg-[#2e2e2e] text-[#1f1f1d] dark:text-[#f5f5f4] font-medium'
                                  : 'text-[#5c5c57] dark:text-[#a8a8a2] hover:bg-[#efefec] dark:hover:bg-[#292929]'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectNote(note.id);
                                  onCloseMobile();
                                }}
                                className="flex-1 flex items-center gap-2 min-w-0 text-left text-[12.5px] cursor-pointer"
                              >
                                <FileText className="w-3.5 h-3.5 shrink-0 opacity-70" />
                                <span className="truncate">{note.title}</span>
                              </button>
                              <div className="flex items-center gap-0.5 shrink-0">
                                {note.isFavorite && (
                                  <Star
                                    className="w-3 h-3 text-amber-500 fill-amber-500"
                                    aria-label="Starred"
                                  />
                                )}
                                <button
                                  type="button"
                                  onClick={() => onDeleteNote(note.id)}
                                  aria-label={`Delete note ${note.title}`}
                                  title={`Delete ${note.title}`}
                                  className="p-0.5 rounded opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-[#dededc] dark:hover:bg-[#3a3a3a] text-[#787774] hover:text-red-600 dark:hover:text-red-400 transition-opacity cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Controls */}
      <div className="px-3 py-2.5 border-t border-[#e8e8e6] dark:border-[#2e2e2e] flex items-center justify-between gap-1 shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-md text-xs text-[#5c5c57] dark:text-[#a8a8a2] hover:bg-[#ebebea] dark:hover:bg-[#2c2c2c] transition-colors cursor-pointer"
        >
          {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
          <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              onOpenSettings();
              onCloseMobile();
            }}
            aria-label="Workspace settings"
            title="Workspace settings"
            className="p-1.5 rounded-md text-[#5c5c57] dark:text-[#a8a8a2] hover:bg-[#ebebea] dark:hover:bg-[#2c2c2c] transition-colors cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sign out"
            title="Sign out"
            className="p-1.5 rounded-md text-[#5c5c57] dark:text-[#a8a8a2] hover:bg-[#ebebea] dark:hover:bg-[#2c2c2c] hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <div className="hidden lg:block h-screen sticky top-0 shrink-0">{sidebarContent}</div>

      {/* Mobile/Tablet drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-50 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};

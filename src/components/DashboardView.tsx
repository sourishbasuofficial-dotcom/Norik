import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  FileText,
  Folder,
  Plus,
  Star,
  Upload,
} from 'lucide-react';
import {
  ActiveView,
  NoteItem,
  ThemeMode,
  UserProfile,
  WorkspaceState,
} from '../types/norik';
import {
  computeDashboardKpis,
  computeSubjectCoverage,
  formatRelativeDate,
} from '../utils/workspaceLogic';

interface DashboardViewProps {
  user: UserProfile;
  workspace: WorkspaceState;
  theme: ThemeMode;
  onSelectNote: (noteId: string) => void;
  onSelectView: (view: ActiveView) => void;
  onOpenSyllabusModal: () => void;
  onCreateNoteInFolder: (folderId: string) => void;
  onToggleFavorite: (noteId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  workspace,
  theme,
  onSelectNote,
  onSelectView,
  onOpenSyllabusModal,
  onCreateNoteInFolder,
  onToggleFavorite,
}) => {
  const kpis = computeDashboardKpis(workspace);
  const coverageData = computeSubjectCoverage(workspace);
  const folderMap = new Map(workspace.folders.map((f) => [f.id, f]));

  const recentNotes: NoteItem[] = [...workspace.notes]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  const favoriteNotes = workspace.notes.filter((n) => n.isFavorite).slice(0, 5);

  const isDark = theme === 'dark';
  const gridStroke = isDark ? '#2c2c2c' : '#ecece9';
  const axisColor = isDark ? '#9b9b96' : '#6f6f6a';

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 space-y-10">
      {/* Page Greeting & Primary CTA */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#ecece9] dark:border-[#2a2a2a]">
        <div>
          <p className="text-xs text-[#6f6f6a] dark:text-[#9b9b96]">
            Engineering Workspace · {user.role}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1f1f1d] dark:text-[#f5f5f4] mt-1">
            Welcome back, {user.name.split(' ')[0]}
          </h1>
        </div>

        <button
          type="button"
          onClick={onOpenSyllabusModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#1f1f1d] dark:bg-[#ebebea] text-white dark:text-[#191919] text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Import Syllabus</span>
        </button>
      </div>

      {/* KPI Summary Strip */}
      <section aria-label="Workspace metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-lg border border-[#e8e8e6] dark:border-[#2e2e2e] bg-[#fbfbfa] dark:bg-[#202020]">
          <div className="text-xs text-[#6f6f6a] dark:text-[#9b9b96]">Engineering Notes</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#1f1f1d] dark:text-[#f5f5f4]">
            {kpis.totalNotes}
          </div>
          <div className="mt-1 text-[11px] text-[#787774] dark:text-[#8f8f8a]">
            Structured unit documents
          </div>
        </div>

        <div className="p-4 rounded-lg border border-[#e8e8e6] dark:border-[#2e2e2e] bg-[#fbfbfa] dark:bg-[#202020]">
          <div className="text-xs text-[#6f6f6a] dark:text-[#9b9b96]">Subject Folders</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#1f1f1d] dark:text-[#f5f5f4]">
            {kpis.totalFolders}
          </div>
          <div className="mt-1 text-[11px] text-[#787774] dark:text-[#8f8f8a]">
            Active engineering courses
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSelectView('flashcards')}
          className="text-left p-4 rounded-lg border border-[#e8e8e6] dark:border-[#2e2e2e] bg-[#fbfbfa] dark:bg-[#202020] hover:border-[#d0d0cc] dark:hover:border-[#404040] transition-colors cursor-pointer"
        >
          <div className="text-xs text-[#6f6f6a] dark:text-[#9b9b96]">Flashcards Mastered</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#1f1f1d] dark:text-[#f5f5f4]">
            {kpis.masteredFlashcards}
            <span className="text-sm font-normal text-[#787774] dark:text-[#8f8f8a]">
              /{kpis.totalFlashcards}
            </span>
          </div>
          <div className="mt-1 text-[11px] font-mono tabular-nums text-[#787774] dark:text-[#8f8f8a]">
            {kpis.flashcardMasteryPercent}% retention rate
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectView('quiz')}
          className="text-left p-4 rounded-lg border border-[#e8e8e6] dark:border-[#2e2e2e] bg-[#fbfbfa] dark:bg-[#202020] hover:border-[#d0d0cc] dark:hover:border-[#404040] transition-colors cursor-pointer"
        >
          <div className="text-xs text-[#6f6f6a] dark:text-[#9b9b96]">Quiz Average Score</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#1f1f1d] dark:text-[#f5f5f4]">
            {kpis.quizAveragePercent}%
          </div>
          <div className="mt-1 text-[11px] font-mono tabular-nums text-[#787774] dark:text-[#8f8f8a]">
            {kpis.totalQuizAttempts} completed {kpis.totalQuizAttempts === 1 ? 'attempt' : 'attempts'}
          </div>
        </button>
      </section>

      {/* Subject Folders Quick-Access Grid */}
      <section aria-labelledby="folders-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2
            id="folders-heading"
            className="text-sm font-semibold text-[#1f1f1d] dark:text-[#f5f5f4]"
          >
            Subject Folders
          </h2>
          <span className="text-xs text-[#787774] dark:text-[#8f8f8a] font-mono tabular-nums">
            {workspace.folders.length} subjects
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {workspace.folders.map((folder) => {
            const folderNotes = workspace.notes.filter((n) => n.folderId === folder.id);
            const folderCards = workspace.flashcards.filter((f) => f.folderId === folder.id);
            const firstNote = folderNotes[0];

            return (
              <div
                key={folder.id}
                className="p-4 rounded-lg border border-[#e8e8e6] dark:border-[#2e2e2e] bg-white dark:bg-[#1e1e1e] flex flex-col justify-between gap-4 hover:border-[#d0d0cc] dark:hover:border-[#3e3e3e] transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#6f6f6a] dark:text-[#9b9b96]">
                    <span className="inline-flex items-center gap-1.5 font-mono">
                      <Folder className="w-3.5 h-3.5" />
                      {folder.code}
                    </span>
                    <span className="font-mono tabular-nums">
                      {folderNotes.length} {folderNotes.length === 1 ? 'note' : 'notes'} · {folderCards.length} cards
                    </span>
                  </div>
                  <h3 className="mt-2 text-[15px] font-semibold text-[#1f1f1d] dark:text-[#f5f5f4]">
                    {folder.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#6f6f6a] dark:text-[#9b9b96] line-clamp-2">
                    {folder.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#f0f0ed] dark:border-[#2a2a2a] flex items-center justify-between gap-2">
                  {firstNote ? (
                    <button
                      type="button"
                      onClick={() => onSelectNote(firstNote.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#1f1f1d] dark:text-[#ebebea] hover:text-[#2563eb] dark:hover:text-[#60a5fa] transition-colors cursor-pointer"
                    >
                      <span>Open notes</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="text-xs text-[#8a8a84]">Empty folder</span>
                  )}

                  <button
                    type="button"
                    onClick={() => onCreateNoteInFolder(folder.id)}
                    aria-label={`New note in ${folder.name}`}
                    className="inline-flex items-center gap-1 text-xs text-[#6f6f6a] dark:text-[#9b9b96] hover:text-[#1f1f1d] dark:hover:text-[#ebebea] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add note</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Subject Coverage Bar Chart */}
      <section
        aria-labelledby="coverage-heading"
        className="p-5 rounded-lg border border-[#e8e8e6] dark:border-[#2e2e2e] bg-white dark:bg-[#1e1e1e]"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2
              id="coverage-heading"
              className="text-sm font-semibold text-[#1f1f1d] dark:text-[#f5f5f4]"
            >
              Subject Coverage Breakdown
            </h2>
            <p className="text-xs text-[#6f6f6a] dark:text-[#9b9b96] mt-0.5">
              Distribution of structured notes, flashcards, and quiz items across courses
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#6f6f6a] dark:text-[#9b9b96]">
            <span>Notes (Ink)</span>
            <span aria-hidden="true">·</span>
            <span>Flashcards (Blue)</span>
            <span aria-hidden="true">·</span>
            <span>Quizzes (Slate)</span>
          </div>
        </div>

        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={coverageData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis
                dataKey="shortName"
                tick={{ fill: axisColor, fontSize: 12 }}
                axisLine={{ stroke: gridStroke }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: axisColor, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }}
                contentStyle={{
                  backgroundColor: isDark ? '#242424' : '#ffffff',
                  borderColor: isDark ? '#363636' : '#e5e5e2',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: isDark ? '#ebebea' : '#1f1f1d',
                }}
              />
              <Bar
                dataKey="notes"
                name="Notes"
                fill={isDark ? '#e5e5e2' : '#1f1f1d'}
                radius={[4, 4, 0, 0]}
                maxBarSize={32}
              />
              <Bar
                dataKey="flashcards"
                name="Flashcards"
                fill={isDark ? '#60a5fa' : '#2563eb'}
                radius={[4, 4, 0, 0]}
                maxBarSize={32}
              />
              <Bar
                dataKey="quizzes"
                name="Quiz Questions"
                fill={isDark ? '#737373' : '#9ca3af'}
                radius={[4, 4, 0, 0]}
                maxBarSize={32}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Bottom 2-Column Split: Recent Notes & Starred Favorites */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Notes */}
        <section
          aria-labelledby="recent-notes-heading"
          className="rounded-lg border border-[#e8e8e6] dark:border-[#2e2e2e] bg-white dark:bg-[#1e1e1e] overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-[#ecece9] dark:border-[#2a2a2a] flex items-center justify-between">
            <h2
              id="recent-notes-heading"
              className="text-sm font-semibold text-[#1f1f1d] dark:text-[#f5f5f4]"
            >
              Recent Notes
            </h2>
            <span className="text-xs text-[#787774] dark:text-[#8f8f8a]">Latest edits</span>
          </div>

          <div className="divide-y divide-[#f0f0ed] dark:divide-[#282828]">
            {recentNotes.map((note) => {
              const folder = folderMap.get(note.folderId);
              return (
                <div
                  key={note.id}
                  className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#f9f9f7] dark:hover:bg-[#252525] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onSelectNote(note.id)}
                    className="flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2 text-[13.5px] font-medium text-[#1f1f1d] dark:text-[#f5f5f4] truncate">
                      <FileText className="w-3.5 h-3.5 shrink-0 text-[#787774]" />
                      <span className="truncate">{note.title}</span>
                    </div>
                    <div className="mt-0.5 text-xs text-[#6f6f6a] dark:text-[#9b9b96] flex items-center gap-1.5 truncate">
                      <span>{folder?.name ?? 'General'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{note.unit}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatRelativeDate(note.updatedAt)}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(note.id)}
                    aria-label={
                      note.isFavorite
                        ? `Remove ${note.title} from favorites`
                        : `Star ${note.title}`
                    }
                    className="p-1.5 rounded-md hover:bg-[#ebebea] dark:hover:bg-[#323232] transition-colors cursor-pointer shrink-0"
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${
                        note.isFavorite
                          ? 'text-amber-500 fill-amber-500'
                          : 'text-[#9b9b96]'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Starred Favorites */}
        <section
          aria-labelledby="starred-notes-heading"
          className="rounded-lg border border-[#e8e8e6] dark:border-[#2e2e2e] bg-white dark:bg-[#1e1e1e] overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-[#ecece9] dark:border-[#2a2a2a] flex items-center justify-between">
            <h2
              id="starred-notes-heading"
              className="text-sm font-semibold text-[#1f1f1d] dark:text-[#f5f5f4]"
            >
              Starred Favorites
            </h2>
            <button
              type="button"
              onClick={() => onSelectView('favorites')}
              className="text-xs text-[#5c5c57] dark:text-[#a8a8a2] hover:text-[#1f1f1d] dark:hover:text-[#f5f5f4] transition-colors cursor-pointer"
            >
              View all
            </button>
          </div>

          {favoriteNotes.length === 0 ? (
            <div className="px-4 py-10 text-center text-xs text-[#6f6f6a] dark:text-[#9b9b96]">
              Star important notes from any page header to pin them here for exam review.
            </div>
          ) : (
            <div className="divide-y divide-[#f0f0ed] dark:divide-[#282828]">
              {favoriteNotes.map((note) => {
                const folder = folderMap.get(note.folderId);
                return (
                  <div
                    key={note.id}
                    className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#f9f9f7] dark:hover:bg-[#252525] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectNote(note.id)}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <div className="text-[13.5px] font-medium text-[#1f1f1d] dark:text-[#f5f5f4] truncate">
                        {note.title}
                      </div>
                      <div className="mt-0.5 text-xs text-[#6f6f6a] dark:text-[#9b9b96] flex items-center gap-1.5 truncate">
                        <span>{folder?.name ?? 'General'}</span>
                        <span aria-hidden="true">·</span>
                        <span>{note.unit}</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleFavorite(note.id)}
                      aria-label={`Unstar ${note.title}`}
                      className="p-1.5 rounded-md hover:bg-[#ebebea] dark:hover:bg-[#323232] transition-colors cursor-pointer shrink-0"
                    >
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

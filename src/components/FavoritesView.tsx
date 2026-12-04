import React, { useState } from 'react';
import { ArrowUpRight, FileText, Star } from 'lucide-react';
import { NoteItem, SubjectFolder } from '../types/norik';
import { formatRelativeDate } from '../utils/workspaceLogic';

interface FavoritesViewProps {
  notes: NoteItem[];
  folders: SubjectFolder[];
  onSelectNote: (noteId: string) => void;
  onToggleFavorite: (noteId: string) => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  notes,
  folders,
  onSelectNote,
  onToggleFavorite,
}) => {
  const [selectedFolder, setSelectedFolder] = useState<string>('all');
  const folderMap = new Map(folders.map((f) => [f.id, f]));

  const starred = notes.filter((n) => n.isFavorite);
  const filtered =
    selectedFolder === 'all'
      ? starred
      : starred.filter((n) => n.folderId === selectedFolder);

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 space-y-6">
      <div className="pb-5 border-b border-[#ecece9] dark:border-[#2a2a2a] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#6f6f6a] dark:text-[#9b9b96]">Pinned Study References</p>
          <h1 className="text-2xl font-bold tracking-tight text-[#1f1f1d] dark:text-[#f5f5f4] mt-1">
            Favorite Notes
          </h1>
        </div>
        <span className="text-xs font-mono tabular-nums text-[#6f6f6a] dark:text-[#9b9b96]">
          {starred.length} starred {starred.length === 1 ? 'note' : 'notes'}
        </span>
      </div>

      {/* Subject Filter Bar */}
      {starred.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Filter favorites by subject"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedFolder === 'all'}
            onClick={() => setSelectedFolder('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedFolder === 'all'
                ? 'bg-[#1f1f1d] dark:bg-[#ebebea] text-white dark:text-[#191919]'
                : 'bg-[#f4f4f1] dark:bg-[#242424] text-[#5c5c57] dark:text-[#a8a8a2] hover:bg-[#eaeae6] dark:hover:bg-[#2e2e2e]'
            }`}
          >
            All Subjects
          </button>
          {folders.map((folder) => (
            <button
              key={folder.id}
              type="button"
              role="tab"
              aria-selected={selectedFolder === folder.id}
              onClick={() => setSelectedFolder(folder.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedFolder === folder.id
                  ? 'bg-[#1f1f1d] dark:bg-[#ebebea] text-white dark:text-[#191919]'
                  : 'bg-[#f4f4f1] dark:bg-[#242424] text-[#5c5c57] dark:text-[#a8a8a2] hover:bg-[#eaeae6] dark:hover:bg-[#2e2e2e]'
              }`}
            >
              {folder.name}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="p-12 rounded-lg border border-dashed border-[#dededc] dark:border-[#343434] text-center space-y-2">
          <Star className="w-6 h-6 mx-auto text-[#9b9b96]" />
          <h2 className="text-sm font-semibold text-[#1f1f1d] dark:text-[#f5f5f4]">
            No starred notes here
          </h2>
          <p className="text-xs text-[#6f6f6a] dark:text-[#9b9b96] max-w-sm mx-auto">
            Click the star icon in any note header to bookmark formulas and high-yield exam units.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((note) => {
            const folder = folderMap.get(note.folderId);
            const preview = note.content
              .replace(/```[\s\S]*?```/g, '')
              .replace(/[#>*`]/g, '')
              .replace(/\s+/g, ' ')
              .trim()
              .slice(0, 140);

            return (
              <div
                key={note.id}
                className="p-5 rounded-lg border border-[#e8e8e6] dark:border-[#2e2e2e] bg-white dark:bg-[#1e1e1e] flex flex-col justify-between gap-4 hover:border-[#d0d0cc] dark:hover:border-[#404040] transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#6f6f6a] dark:text-[#9b9b96]">
                    <span className="truncate">
                      {folder?.name ?? 'General'} · {note.unit}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(note.id)}
                      aria-label={`Remove ${note.title} from favorites`}
                      className="p-1 rounded hover:bg-[#f0f0ed] dark:hover:bg-[#2c2c2c] cursor-pointer shrink-0"
                    >
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    </button>
                  </div>

                  <h2 className="mt-2 text-base font-semibold text-[#1f1f1d] dark:text-[#f5f5f4] flex items-center gap-2">
                    <FileText className="w-4 h-4 shrink-0 text-[#787774]" />
                    <span className="truncate">{note.title}</span>
                  </h2>

                  <p className="mt-2 text-xs leading-relaxed text-[#5c5c57] dark:text-[#a8a8a2]">
                    {preview}…
                  </p>
                </div>

                <div className="pt-3 border-t border-[#f0f0ed] dark:border-[#2a2a2a] flex items-center justify-between">
                  <span className="text-[11px] font-mono tabular-nums text-[#787774] dark:text-[#8f8f8a]">
                    Updated {formatRelativeDate(note.updatedAt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectNote(note.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1f1f1d] dark:text-[#ebebea] hover:text-[#2563eb] dark:hover:text-[#60a5fa] transition-colors cursor-pointer"
                  >
                    <span>Open note</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

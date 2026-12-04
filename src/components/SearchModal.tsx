import React, { useEffect, useState } from 'react';
import { FileText, Search, Star, X } from 'lucide-react';
import { NoteItem, SubjectFolder } from '../types/norik';
import { searchNotes } from '../utils/workspaceLogic';

interface SearchModalProps {
  open: boolean;
  notes: NoteItem[];
  folders: SubjectFolder[];
  onClose: () => void;
  onSelectNote: (noteId: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  notes,
  folders,
  onClose,
  onSelectNote,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const results = searchNotes(notes, folders, query);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0
      );
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      onSelectNote(results[selectedIndex].note.id);
      onClose();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Global note search"
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-xl rounded-xl border border-[#e5e5e2] dark:border-[#323232] bg-white dark:bg-[#1e1e1e] text-[#1f1f1d] dark:text-[#ebebea] shadow-2xl overflow-hidden">
        {/* Search Input */}
        <div className="px-4 py-3 border-b border-[#ecece9] dark:border-[#2c2c2c] flex items-center gap-3">
          <Search className="w-4 h-4 text-[#787774] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search notes by title, subject, formula, or content…"
            aria-label="Search workspace notes"
            autoFocus
            className="flex-1 min-w-0 bg-transparent text-sm text-[#1f1f1d] dark:text-[#f5f5f4] placeholder:text-[#8a8a84] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1 rounded hover:bg-[#f0f0ed] dark:hover:bg-[#2c2c2c] text-[#787774] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[380px] overflow-y-auto divide-y divide-[#f2f2ef] dark:divide-[#282828]">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center text-xs text-[#6f6f6a] dark:text-[#9b9b96]">
              No matching engineering notes found for "{query}".
            </div>
          ) : (
            results.map(({ note, folderName, snippet }, idx) => {
              const isHighlighted = idx === selectedIndex;
              return (
                <button
                  key={note.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => {
                    onSelectNote(note.id);
                    onClose();
                  }}
                  className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                    isHighlighted
                      ? 'bg-[#f4f4f1] dark:bg-[#282828]'
                      : 'hover:bg-[#f9f9f7] dark:hover:bg-[#242424]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-medium text-[#1f1f1d] dark:text-[#f5f5f4] truncate">
                      <FileText className="w-3.5 h-3.5 shrink-0 text-[#787774]" />
                      <span className="truncate">{note.title}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-[#6f6f6a] dark:text-[#9b9b96] shrink-0">
                      <span>{folderName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{note.unit}</span>
                      {note.isFavorite && (
                        <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                      )}
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-[#6f6f6a] dark:text-[#9b9b96] line-clamp-1">
                    {snippet}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-4 py-2 border-t border-[#ecece9] dark:border-[#2c2c2c] bg-[#fbfbfa] dark:bg-[#1b1b1b] flex items-center justify-between text-[11px] text-[#787774] dark:text-[#8f8f8a]">
          <span>↑↓ Navigate · Enter Open · Esc Close</span>
          <span className="font-mono tabular-nums">{results.length} results</span>
        </div>
      </div>
    </div>
  );
};

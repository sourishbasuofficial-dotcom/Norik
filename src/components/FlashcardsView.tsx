import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Sparkles,
} from 'lucide-react';
import { FlashcardItem, NoteItem, SubjectFolder } from '../types/norik';
import { generateFlashcardsForNote } from '../utils/geminiService';
import {
  computeFlashcardProgress,
  filterFlashcardsByFolder,
} from '../utils/workspaceLogic';

interface FlashcardsViewProps {
  flashcards: FlashcardItem[];
  folders: SubjectFolder[];
  notes: NoteItem[];
  activeNoteId: string | null;
  onToggleMastered: (cardId: string, mastered: boolean) => void;
  onAddFlashcards: (cards: Omit<FlashcardItem, 'id' | 'createdAt'>[]) => void;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  flashcards,
  folders,
  notes,
  activeNoteId,
  onToggleMastered,
  onAddFlashcards,
}) => {
  const [selectedFolder, setSelectedFolder] = useState<string>('all');
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const deck = filterFlashcardsByFolder(flashcards, selectedFolder);
  const progress = computeFlashcardProgress(deck);
  const safeIndex = deck.length > 0 ? Math.min(cardIndex, deck.length - 1) : 0;
  const activeCard = deck[safeIndex] ?? null;

  const folderMap = new Map(folders.map((f) => [f.id, f.name]));

  useEffect(() => {
    setCardIndex(0);
    setIsFlipped(false);
  }, [selectedFolder]);

  const handleNext = () => {
    if (deck.length <= 1) return;
    setIsFlipped(false);
    setCardIndex((prev) => (prev + 1) % deck.length);
  };

  const handlePrev = () => {
    if (deck.length <= 1) return;
    setIsFlipped(false);
    setCardIndex((prev) => (prev - 1 + deck.length) % deck.length);
  };

  const handleMarkStatus = (mastered: boolean) => {
    if (!activeCard) return;
    onToggleMastered(activeCard.id, mastered);
    if (deck.length > 1) {
      setIsFlipped(false);
      setCardIndex((prev) => (prev + 1) % deck.length);
    }
  };

  const handleGenerate = async () => {
    const targetNote =
      (selectedFolder !== 'all'
        ? notes.find((n) => n.folderId === selectedFolder)
        : notes.find((n) => n.id === activeNoteId) ?? notes[0]) ?? null;

    if (!targetNote) return;

    setIsGenerating(true);
    setStatusMessage(null);
    try {
      const subjectName = folderMap.get(targetNote.folderId) ?? 'Engineering';
      const { cards, usedGemini } = await generateFlashcardsForNote(
        targetNote,
        subjectName
      );
      onAddFlashcards(cards);
      setStatusMessage(
        usedGemini
          ? `Added ${cards.length} Gemini flashcards from "${targetNote.title}".`
          : `Added ${cards.length} study flashcards from "${targetNote.title}".`
      );
      setCardIndex(0);
      setIsFlipped(false);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="pb-5 border-b border-[#ecece9] dark:border-[#2a2a2a] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#6f6f6a] dark:text-[#9b9b96]">
            Active Recall · Spaced Review Deck
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#1f1f1d] dark:text-[#f5f5f4] mt-1">
            AI Flashcards
          </h1>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={isGenerating || notes.length === 0}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#1f1f1d] dark:bg-[#ebebea] text-white dark:text-[#191919] text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{isGenerating ? 'Generating…' : 'Generate'}</span>
        </button>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="px-3.5 py-2 rounded-lg border border-[#e5e5e2] dark:border-[#323232] bg-[#f7f7f5] dark:bg-[#222222] text-xs text-[#2f2f2c] dark:text-[#d8d8d4]"
        >
          {statusMessage}
        </div>
      )}

      {/* Subject Filter Tabs */}
      <div
        className="flex flex-wrap items-center gap-1.5"
        role="tablist"
        aria-label="Filter flashcards by subject"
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
          All Subjects ({flashcards.length})
        </button>
        {folders.map((folder) => {
          const count = flashcards.filter((f) => f.folderId === folder.id).length;
          return (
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
              {folder.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Mastery Progress Bar */}
      <div className="p-4 rounded-lg border border-[#e8e8e6] dark:border-[#2e2e2e] bg-[#fbfbfa] dark:bg-[#202020] space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[#1f1f1d] dark:text-[#f5f5f4]">
            Deck Mastery Progress
          </span>
          <span className="font-mono tabular-nums text-[#6f6f6a] dark:text-[#9b9b96]">
            {progress.mastered} Mastered · {progress.learning} Still Learning ({progress.percent}%)
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-[#e8e8e6] dark:bg-[#303030] overflow-hidden">
          <div
            className="h-full bg-[#1f1f1d] dark:bg-[#ebebea] transition-all duration-300"
            style={{ width: `${progress.percent}%` }}
          />
        </div>
      </div>

      {/* 3D Flip Card Stage */}
      {activeCard ? (
        <div className="space-y-5">
          <div className="card-perspective h-[310px] sm:h-[330px] w-full">
            <button
              type="button"
              onClick={() => setIsFlipped((v) => !v)}
              aria-label={
                isFlipped
                  ? 'Show flashcard question front'
                  : 'Flip flashcard to reveal answer'
              }
              className={`card-inner w-full h-full text-left cursor-pointer focus:outline-none ${
                isFlipped ? 'is-flipped' : ''
              }`}
            >
              {/* Front Face */}
              <div className="card-face rounded-xl border border-[#e5e5e2] dark:border-[#323232] bg-white dark:bg-[#1e1e1e] p-6 sm:p-8 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-[#6f6f6a] dark:text-[#9b9b96]">
                  <span>
                    {folderMap.get(activeCard.folderId) ?? 'Engineering'} · Question
                  </span>
                  <span className="font-mono tabular-nums">
                    Card {safeIndex + 1} / {deck.length} ·{' '}
                    {activeCard.mastered ? 'Mastered' : 'Still Learning'}
                  </span>
                </div>

                <div className="my-auto py-4">
                  <p className="text-lg sm:text-xl font-semibold leading-snug text-[#1f1f1d] dark:text-[#f5f5f4] max-w-2xl">
                    {activeCard.front}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs text-[#787774] dark:text-[#8f8f8a]">
                  <span className="inline-flex items-center gap-1.5">
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Click card to flip for answer</span>
                  </span>
                </div>
              </div>

              {/* Back Face */}
              <div className="card-face card-face-back rounded-xl border border-[#d6d6d2] dark:border-[#3c3c3c] bg-[#f7f7f5] dark:bg-[#222222] p-6 sm:p-8 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-[#6f6f6a] dark:text-[#9b9b96]">
                  <span>
                    {folderMap.get(activeCard.folderId) ?? 'Engineering'} · Answer
                  </span>
                  <span className="font-mono tabular-nums">
                    Card {safeIndex + 1} / {deck.length}
                  </span>
                </div>

                <div className="my-auto py-3 space-y-4">
                  <p className="text-[15px] sm:text-base leading-relaxed text-[#1f1f1d] dark:text-[#f0f0ed] max-w-2xl">
                    {activeCard.back}
                  </p>
                  {activeCard.formula && (
                    <div className="px-3.5 py-2.5 rounded-md border border-[#e5e5e2] dark:border-[#343434] bg-white dark:bg-[#191919] font-mono text-xs text-[#1f1f1d] dark:text-[#e6e6e3]">
                      {activeCard.formula}
                    </div>
                  )}
                </div>

                <div className="text-xs text-[#787774] dark:text-[#8f8f8a]">
                  Click card to return to question
                </div>
              </div>
            </button>
          </div>

          {/* Card Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous flashcard"
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-md border border-[#dededc] dark:border-[#343434] bg-white dark:bg-[#222222] hover:bg-[#f2f2ef] dark:hover:bg-[#2d2d2d] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next flashcard"
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-md border border-[#dededc] dark:border-[#343434] bg-white dark:bg-[#222222] hover:bg-[#f2f2ef] dark:hover:bg-[#2d2d2d] transition-colors cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleMarkStatus(false)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                  !activeCard.mastered
                    ? 'border-amber-500/60 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300'
                    : 'border-[#dededc] dark:border-[#343434] bg-white dark:bg-[#222222] text-[#5c5c57] dark:text-[#a8a8a2] hover:bg-[#f2f2ef] dark:hover:bg-[#2d2d2d]'
                }`}
              >
                Still Learning
              </button>
              <button
                type="button"
                onClick={() => handleMarkStatus(true)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                  activeCard.mastered
                    ? 'border-emerald-600/60 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                    : 'border-[#1f1f1d] dark:border-[#ebebea] bg-[#1f1f1d] dark:bg-[#ebebea] text-white dark:text-[#191919] hover:opacity-90'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Mark Mastered</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-12 rounded-lg border border-dashed border-[#dededc] dark:border-[#343434] text-center space-y-3">
          <h2 className="text-sm font-semibold text-[#1f1f1d] dark:text-[#f5f5f4]">
            No flashcards in this subject yet
          </h2>
          <p className="text-xs text-[#6f6f6a] dark:text-[#9b9b96]">
            Click Generate to create active-recall cards from your engineering notes.
          </p>
        </div>
      )}
    </div>
  );
};

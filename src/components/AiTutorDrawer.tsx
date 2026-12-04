import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Send, Trash2, X } from 'lucide-react';
import { ChatMessage, NoteItem, SubjectFolder } from '../types/norik';
import { askEngineeringTutor } from '../utils/geminiService';
import { MarkdownRenderer } from './MarkdownRenderer';

interface AiTutorDrawerProps {
  open: boolean;
  onClose: () => void;
  activeNote: NoteItem | null;
  activeFolder: SubjectFolder | null;
  messages: ChatMessage[];
  onAppendMessage: (msg: Omit<ChatMessage, 'id'>) => void;
  onClearHistory: () => void;
}

const QUICK_PROMPTS = [
  'Summarize this note',
  'Key formulas',
  'Exam question',
];

export const AiTutorDrawer: React.FC<AiTutorDrawerProps> = ({
  open,
  onClose,
  activeNote,
  activeFolder,
  messages,
  onAppendMessage,
  onClearHistory,
}) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, open]);

  if (!open) return null;

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isLoading) return;

    setInput('');
    onAppendMessage({
      role: 'user',
      content: trimmed,
      noteId: activeNote?.id ?? null,
      timestamp: new Date().toISOString(),
    });

    setIsLoading(true);
    try {
      const { reply } = await askEngineeringTutor(
        trimmed,
        activeNote,
        activeFolder?.name ?? null
      );
      onAppendMessage({
        role: 'assistant',
        content: reply,
        noteId: activeNote?.id ?? null,
        timestamp: new Date().toISOString(),
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/25 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        aria-label="Norik AI Tutor"
        className="relative z-10 w-full max-w-[420px] h-full bg-white dark:bg-[#1b1b1b] border-l border-[#e8e8e6] dark:border-[#2e2e2e] flex flex-col shadow-xl"
      >
        {/* Header */}
        <div className="h-14 px-4 border-b border-[#e8e8e6] dark:border-[#2e2e2e] flex items-center justify-between shrink-0">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-[#1f1f1d] dark:text-[#f5f5f4]">
              AI Engineering Tutor
            </div>
            <div className="text-[11px] text-[#6f6f6a] dark:text-[#9b9b96] truncate">
              {activeNote
                ? `Context: ${activeNote.title}`
                : 'General engineering workspace context'}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onClearHistory}
              aria-label="Clear tutor chat history"
              title="Clear chat history"
              className="p-1.5 rounded-md text-[#6f6f6a] dark:text-[#9b9b96] hover:bg-[#f2f2ef] dark:hover:bg-[#2a2a2a] cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close AI Tutor panel"
              className="p-1.5 rounded-md text-[#6f6f6a] dark:text-[#9b9b96] hover:bg-[#f2f2ef] dark:hover:bg-[#2a2a2a] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Active Note Context Bar */}
        {activeNote && (
          <div className="px-4 py-2.5 bg-[#f7f7f5] dark:bg-[#222222] border-b border-[#e8e8e6] dark:border-[#2e2e2e] flex items-center gap-2 text-xs text-[#52524e] dark:text-[#b3b3ae] shrink-0">
            <BookOpen className="w-3.5 h-3.5 shrink-0 text-[#2563eb] dark:text-[#60a5fa]" />
            <span className="truncate">
              Reading <strong>{activeNote.title}</strong> ({activeFolder?.name ?? activeNote.unit})
            </span>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[92%] rounded-lg px-3.5 py-2.5 text-sm ${
                  msg.role === 'user'
                    ? 'bg-[#1f1f1d] dark:bg-[#ebebea] text-white dark:text-[#191919]'
                    : 'bg-[#f7f7f5] dark:bg-[#232323] border border-[#e8e8e6] dark:border-[#303030] text-[#1f1f1d] dark:text-[#e6e6e3]'
                }`}
              >
                {msg.role === 'assistant' ? (
                  <div className="text-[13.5px] leading-relaxed">
                    <MarkdownRenderer content={msg.content} />
                  </div>
                ) : (
                  <p className="text-[13.5px] leading-relaxed">{msg.content}</p>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="text-xs text-[#6f6f6a] dark:text-[#9b9b96] px-1">
              Tutor is analyzing note context…
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick Prompts + Composer */}
        <div className="p-3.5 border-t border-[#e8e8e6] dark:border-[#2e2e2e] bg-[#fbfbfa] dark:bg-[#1e1e1e] space-y-2.5 shrink-0">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={isLoading}
                onClick={() => void sendPrompt(chip)}
                className="px-2.5 py-1 text-xs font-medium rounded-md border border-[#dededc] dark:border-[#343434] bg-white dark:bg-[#252525] text-[#37352f] dark:text-[#d4d4d0] hover:bg-[#f0f0ed] dark:hover:bg-[#303030] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                {chip}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about formulas, proofs, or code…"
              aria-label="Ask AI Tutor a question"
              className="flex-1 min-w-0 px-3 py-2 text-sm rounded-lg border border-[#dededc] dark:border-[#343434] bg-white dark:bg-[#191919] text-[#1f1f1d] dark:text-[#ebebea] focus:outline-none focus:border-[#2563eb]"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="Send message to AI Tutor"
              className="p-2.5 rounded-lg bg-[#1f1f1d] dark:bg-[#ebebea] text-white dark:text-[#191919] hover:opacity-90 transition-opacity disabled:opacity-40 cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
};

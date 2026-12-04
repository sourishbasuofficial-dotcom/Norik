import React, { useRef, useState } from 'react';
import {
  Bold,
  Code,
  Download,
  Edit3,
  Eye,
  GitBranch,
  Heading2,
  Heading3,
  Info,
  List,
  Sigma,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { DiagramSpec, NoteItem, SubjectFolder } from '../types/norik';
import { enhanceNoteWithAI, generateDiagramForNote } from '../utils/geminiService';
import { exportNoteToPdf } from '../utils/pdfExport';
import { formatRelativeDate } from '../utils/workspaceLogic';
import { EngineeringDiagram } from './EngineeringDiagram';
import { MarkdownRenderer } from './MarkdownRenderer';

interface NoteWorkspaceProps {
  note: NoteItem;
  folder: SubjectFolder | undefined;
  onUpdateNote: (noteId: string, patch: Partial<NoteItem>) => void;
  onToggleFavorite: (noteId: string) => void;
  onDeleteNote: (noteId: string) => void;
}

export const NoteWorkspace: React.FC<NoteWorkspaceProps> = ({
  note,
  folder,
  onUpdateNote,
  onToggleFavorite,
  onDeleteNote,
}) => {
  const [mode, setMode] = useState<'read' | 'edit'>('read');
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isGeneratingDiagram, setIsGeneratingDiagram] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const subjectName = folder?.name ?? 'General Engineering';

  const showFeedback = (message: string) => {
    setFeedback(message);
    window.setTimeout(() => {
      setFeedback((current) => (current === message ? null : current));
    }, 3200);
  };

  const handleEnhance = async () => {
    setIsEnhancing(true);
    try {
      const { content, usedGemini } = await enhanceNoteWithAI(note, subjectName);
      onUpdateNote(note.id, { content });
      showFeedback(
        usedGemini
          ? 'Note expanded and structured with Gemini.'
          : 'Note expanded with structured engineering trade-offs and formulas.'
      );
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleGenerateDiagram = async () => {
    setIsGeneratingDiagram(true);
    try {
      const { diagram, usedGemini } = await generateDiagramForNote(note, subjectName);
      onUpdateNote(note.id, { diagram });
      showFeedback(
        usedGemini
          ? `Generated "${diagram.title}" with Gemini.`
          : `Updated technical diagram to "${diagram.title}".`
      );
    } finally {
      setIsGeneratingDiagram(false);
    }
  };

  const handleDownloadPdf = () => {
    exportNoteToPdf(note, subjectName);
    showFeedback(`Downloaded ${note.title}.pdf`);
  };

  const insertSnippet = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      onUpdateNote(note.id, { content: `${note.content}\n${snippet}` });
      return;
    }
    const start = el.selectionStart ?? note.content.length;
    const end = el.selectionEnd ?? note.content.length;
    const before = note.content.slice(0, start);
    const after = note.content.slice(end);
    const nextContent = `${before}${snippet}${after}`;
    onUpdateNote(note.id, { content: nextContent });

    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + snippet.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const toolbarItems = [
    { label: 'H2', icon: <Heading2 className="w-3.5 h-3.5" />, snippet: '\n## Section Heading\n' },
    { label: 'H3', icon: <Heading3 className="w-3.5 h-3.5" />, snippet: '\n### Subheading\n' },
    { label: 'Bold', icon: <Bold className="w-3.5 h-3.5" />, snippet: '**key term**' },
    { label: 'List', icon: <List className="w-3.5 h-3.5" />, snippet: '\n- Bullet point\n- Second point\n' },
    {
      label: 'Callout',
      icon: <Info className="w-3.5 h-3.5" />,
      snippet: '\n> [!NOTE]\n> Important engineering constraint or exam insight.\n',
    },
    {
      label: 'Formula',
      icon: <Sigma className="w-3.5 h-3.5" />,
      snippet: '\n> [!FORMULA]\n> Throughput = Operations / Latency\n',
    },
    {
      label: 'Code',
      icon: <Code className="w-3.5 h-3.5" />,
      snippet: '\n```ts\nfunction example(n: number): number {\n  return n * 2;\n}\n```\n',
    },
  ];

  const handleRemoveDiagram = () => {
    onUpdateNote(note.id, { diagram: null as DiagramSpec | null });
  };

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-10 py-8 pb-20">
      {/* Note Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-5 mb-6 border-b border-[#ecece9] dark:border-[#2a2a2a]">
        {/* Read / Edit Segmented Toggle */}
        <div
          className="inline-flex items-center p-0.5 rounded-lg bg-[#f2f2ef] dark:bg-[#252525] border border-[#e6e6e3] dark:border-[#323232]"
          role="tablist"
          aria-label="Note mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'read'}
            onClick={() => setMode('read')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'read'
                ? 'bg-white dark:bg-[#191919] text-[#1f1f1d] dark:text-[#f5f5f4] shadow-xs'
                : 'text-[#6f6f6a] dark:text-[#9b9b96] hover:text-[#1f1f1d] dark:hover:text-[#ebebea]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Read Mode</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'edit'}
            onClick={() => setMode('edit')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'edit'
                ? 'bg-white dark:bg-[#191919] text-[#1f1f1d] dark:text-[#f5f5f4] shadow-xs'
                : 'text-[#6f6f6a] dark:text-[#9b9b96] hover:text-[#1f1f1d] dark:hover:text-[#ebebea]'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Markdown</span>
          </button>
        </div>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleEnhance}
            disabled={isEnhancing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#1f1f1d] dark:bg-[#ebebea] text-white dark:text-[#191919] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isEnhancing ? 'Enhancing…' : 'AI Enhance Notes'}</span>
          </button>

          <button
            type="button"
            onClick={handleGenerateDiagram}
            disabled={isGeneratingDiagram}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#dededc] dark:border-[#343434] bg-white dark:bg-[#222222] text-[#1f1f1d] dark:text-[#ebebea] hover:bg-[#f2f2ef] dark:hover:bg-[#2d2d2d] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span>{isGeneratingDiagram ? 'Drawing…' : 'AI Diagram'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#dededc] dark:border-[#343434] bg-white dark:bg-[#222222] text-[#1f1f1d] dark:text-[#ebebea] hover:bg-[#f2f2ef] dark:hover:bg-[#2d2d2d] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(note.id)}
            aria-label={note.isFavorite ? 'Remove note from favorites' : 'Star note as favorite'}
            title={note.isFavorite ? 'Starred favorite' : 'Star note'}
            className="p-1.5 rounded-md border border-[#dededc] dark:border-[#343434] bg-white dark:bg-[#222222] hover:bg-[#f2f2ef] dark:hover:bg-[#2d2d2d] transition-colors cursor-pointer"
          >
            <Star
              className={`w-4 h-4 ${
                note.isFavorite ? 'text-amber-500 fill-amber-500' : 'text-[#787774]'
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => onDeleteNote(note.id)}
            aria-label={`Delete note ${note.title}`}
            title="Delete note"
            className="p-1.5 rounded-md border border-[#dededc] dark:border-[#343434] bg-white dark:bg-[#222222] hover:bg-red-50 dark:hover:bg-red-950/40 text-[#787774] hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Inline status feedback */}
      {feedback && (
        <div
          role="status"
          className="mb-5 px-3.5 py-2 rounded-lg border border-[#e5e5e2] dark:border-[#323232] bg-[#f7f7f5] dark:bg-[#222222] text-xs text-[#2f2f2c] dark:text-[#d8d8d4]"
        >
          {feedback}
        </div>
      )}

      {/* Notion-style Page Metadata & Title */}
      <div className="mb-6 space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6f6f6a] dark:text-[#9b9b96]">
          <span>{subjectName}</span>
          <span aria-hidden="true">·</span>
          {mode === 'edit' ? (
            <input
              type="text"
              value={note.unit}
              onChange={(e) => onUpdateNote(note.id, { unit: e.target.value })}
              aria-label="Unit label"
              className="w-24 px-1.5 py-0.5 text-xs font-mono rounded border border-[#dededc] dark:border-[#343434] bg-white dark:bg-[#222222] text-[#1f1f1d] dark:text-[#ebebea]"
            />
          ) : (
            <span className="font-mono">{note.unit}</span>
          )}
          <span aria-hidden="true">·</span>
          <span>Updated {formatRelativeDate(note.updatedAt)}</span>
        </div>

        {mode === 'edit' ? (
          <input
            type="text"
            value={note.title}
            onChange={(e) => onUpdateNote(note.id, { title: e.target.value })}
            aria-label="Note title"
            placeholder="Untitled Engineering Note"
            className="w-full text-2xl sm:text-3xl font-bold tracking-tight bg-transparent text-[#1f1f1d] dark:text-[#f5f5f4] focus:outline-none border-b border-transparent focus:border-[#dededc] dark:focus:border-[#363636] pb-1"
          />
        ) : (
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1f1f1d] dark:text-[#f5f5f4]">
            {note.title}
          </h1>
        )}
      </div>

      {/* Editor or Reader Body */}
      {mode === 'edit' ? (
        <div className="rounded-lg border border-[#e5e5e2] dark:border-[#303030] bg-[#fbfbfa] dark:bg-[#1e1e1e] overflow-hidden">
          {/* Quick-insert Markdown Toolbar */}
          <div className="px-3 py-2 border-b border-[#e8e8e6] dark:border-[#2c2c2c] bg-[#f7f7f5] dark:bg-[#222222] flex flex-wrap items-center gap-1">
            {toolbarItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => insertSnippet(item.snippet)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded hover:bg-[#e9e9e6] dark:hover:bg-[#323232] text-[#37352f] dark:text-[#d4d4d0] transition-colors cursor-pointer"
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <textarea
            ref={textareaRef}
            value={note.content}
            onChange={(e) => onUpdateNote(note.id, { content: e.target.value })}
            aria-label="Markdown note content"
            rows={18}
            className="w-full p-5 font-mono text-[13.5px] leading-[1.7] bg-white dark:bg-[#191919] text-[#1f1f1d] dark:text-[#ebebea] focus:outline-none resize-y"
          />
        </div>
      ) : (
        <article>
          <MarkdownRenderer content={note.content} />
        </article>
      )}

      {/* Technical Diagram Block */}
      {note.diagram ? (
        <div className="mt-8">
          <EngineeringDiagram
            diagram={note.diagram}
            onCycleDiagram={handleGenerateDiagram}
            isGenerating={isGeneratingDiagram}
          />
          {mode === 'edit' && (
            <div className="flex justify-end -mt-4">
              <button
                type="button"
                onClick={handleRemoveDiagram}
                className="text-xs text-[#787774] hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
              >
                Remove diagram from note
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-8 p-5 rounded-lg border border-dashed border-[#dededc] dark:border-[#343434] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium text-[#1f1f1d] dark:text-[#ebebea]">
              No technical diagram attached
            </div>
            <p className="text-xs text-[#6f6f6a] dark:text-[#9b9b96] mt-0.5">
              Generate a theme-aware SVG engineering diagram for this unit.
            </p>
          </div>
          <button
            type="button"
            onClick={handleGenerateDiagram}
            disabled={isGeneratingDiagram}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#dededc] dark:border-[#343434] bg-white dark:bg-[#222222] hover:bg-[#f2f2ef] dark:hover:bg-[#2d2d2d] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span>Add AI Diagram</span>
          </button>
        </div>
      )}
    </div>
  );
};

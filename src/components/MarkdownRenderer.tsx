import React, { useState } from 'react';
import { Check, Copy, Info, Sigma } from 'lucide-react';
import { parseMarkdownBlocks } from '../utils/workspaceLogic';

interface MarkdownRendererProps {
  content: string;
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  // Tokenize **bold**, *italic*, and `inline code`
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  const parts = text.split(pattern);

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-[#1f1f1d] dark:text-[#f2f2f0]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 text-[0.875em] font-mono break-words rounded bg-[#f2f2ef] dark:bg-[#2a2a2a] text-[#1f1f1d] dark:text-[#e6e6e3] border border-[#e5e5e2] dark:border-[#363636]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const blocks = parseMarkdownBlocks(content);

  const handleCopyCode = async (code: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedIndex(idx);
      setTimeout(() => setCopiedIndex(null), 1600);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  if (blocks.length === 0) {
    return (
      <p className="text-sm text-[#6f6f6a] dark:text-[#9b9b96] italic">
        This note is empty. Switch to Edit Markdown mode to start writing.
      </p>
    );
  }

  return (
    <div className="space-y-4 text-[15px] leading-[1.7] text-[#2f2f2c] dark:text-[#d8d8d4]">
      {blocks.map((block, idx) => {
        if (block.type === 'h1') {
          return (
            <h1
              key={idx}
              className="text-2xl font-bold tracking-tight text-[#1f1f1d] dark:text-[#f5f5f4] pt-2"
            >
              {block.content}
            </h1>
          );
        }

        if (block.type === 'h2') {
          return (
            <h2
              key={idx}
              className="text-lg font-semibold tracking-tight text-[#1f1f1d] dark:text-[#f5f5f4] pt-4 pb-1 border-b border-[#ecece9] dark:border-[#2c2c2c]"
            >
              {block.content}
            </h2>
          );
        }

        if (block.type === 'h3') {
          return (
            <h3
              key={idx}
              className="text-base font-semibold text-[#1f1f1d] dark:text-[#f5f5f4] pt-2"
            >
              {block.content}
            </h3>
          );
        }

        if (block.type === 'paragraph') {
          return (
            <p key={idx} className="max-w-[72ch]">
              {renderInlineFormatting(block.content)}
            </p>
          );
        }

        if (block.type === 'list') {
          return (
            <ul key={idx} className="list-disc pl-5 space-y-1.5 max-w-[72ch]">
              {(block.items ?? []).map((item, i) => (
                <li key={i}>{renderInlineFormatting(item)}</li>
              ))}
            </ul>
          );
        }

        if (block.type === 'ordered-list') {
          return (
            <ol key={idx} className="list-decimal pl-5 space-y-1.5 max-w-[72ch]">
              {(block.items ?? []).map((item, i) => (
                <li key={i}>{renderInlineFormatting(item)}</li>
              ))}
            </ol>
          );
        }

        if (block.type === 'formula') {
          return (
            <div
              key={idx}
              className="rounded-lg border border-[#e5e5e2] dark:border-[#303030] bg-[#f7f7f5] dark:bg-[#222222] px-4 py-3.5"
            >
              <div className="flex items-center gap-2 text-xs font-medium text-[#5f5f5a] dark:text-[#9e9e98] mb-2">
                <Sigma className="w-3.5 h-3.5 text-[#2563eb] dark:text-[#60a5fa]" />
                <span>Key Formula</span>
              </div>
              <div className="font-mono text-[13px] leading-relaxed text-[#1f1f1d] dark:text-[#f0f0ed] whitespace-pre-wrap">
                {block.content}
              </div>
            </div>
          );
        }

        if (block.type === 'callout') {
          return (
            <div
              key={idx}
              className="rounded-lg border border-[#e5e5e2] dark:border-[#303030] bg-[#f9f9f7] dark:bg-[#222222] px-4 py-3.5 flex items-start gap-3"
            >
              <Info className="w-4 h-4 mt-0.5 shrink-0 text-[#5f5f5a] dark:text-[#a1a19c]" />
              <div className="text-sm leading-relaxed text-[#2f2f2c] dark:text-[#d8d8d4]">
                {renderInlineFormatting(block.content)}
              </div>
            </div>
          );
        }

        if (block.type === 'code') {
          return (
            <div
              key={idx}
              className="rounded-lg border border-[#e5e5e2] dark:border-[#303030] bg-[#f7f7f5] dark:bg-[#1e1e1e] overflow-hidden"
            >
              <div className="flex items-center justify-between px-3.5 py-2 border-b border-[#e8e8e6] dark:border-[#2c2c2c] text-xs text-[#6f6f6a] dark:text-[#9b9b96]">
                <span className="font-mono">{block.language || 'code'}</span>
                <button
                  type="button"
                  onClick={() => handleCopyCode(block.content, idx)}
                  aria-label={`Copy ${block.language || 'code'} snippet`}
                  className="inline-flex items-center gap-1.5 text-xs hover:text-[#1f1f1d] dark:hover:text-[#ebebea] transition-colors cursor-pointer"
                >
                  {copiedIndex === idx ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 overflow-x-auto text-[13px] leading-[1.6] font-mono text-[#1f1f1d] dark:text-[#e6e6e3]">
                <code>{block.content}</code>
              </pre>
            </div>
          );
        }

        return null;
      })}
    </div>
  );
};

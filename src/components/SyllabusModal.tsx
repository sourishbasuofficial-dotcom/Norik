import React, { useState } from 'react';
import { FileText, Image as ImageIcon, Sparkles, Upload, X } from 'lucide-react';
import { SYLLABUS_PRESETS } from '../data/seedData';
import { GeneratedSyllabusPayload } from '../types/norik';
import {
  generateSyllabusFromImage,
  generateSyllabusFromText,
} from '../utils/geminiService';

interface SyllabusModalProps {
  open: boolean;
  onClose: () => void;
  onSyllabusGenerated: (payload: GeneratedSyllabusPayload, usedGemini: boolean) => void;
}

export const SyllabusModal: React.FC<SyllabusModalProps> = ({
  open,
  onClose,
  onSyllabusGenerated,
}) => {
  const [tab, setTab] = useState<'text' | 'image'>('text');
  const [syllabusText, setSyllabusText] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<string>('image/png');
  const [imageName, setImageName] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please upload a PNG, JPG, or WebP syllabus screenshot.');
      return;
    }

    setImageName(file.name);
    setImageMime(file.type);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      setImagePreview(dataUrl);
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
      setImageBase64(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    setError(null);
    if (tab === 'text') {
      if (syllabusText.trim().length < 10) {
        setError('Paste a course syllabus or pick one of the sample presets above.');
        return;
      }
      setIsGenerating(true);
      try {
        const { payload, usedGemini } = await generateSyllabusFromText(syllabusText);
        onSyllabusGenerated(payload, usedGemini);
        setSyllabusText('');
        onClose();
      } finally {
        setIsGenerating(false);
      }
    } else {
      if (!imageBase64) {
        setError('Select a syllabus screenshot or image file first.');
        return;
      }
      setIsGenerating(true);
      try {
        const { payload, usedGemini } = await generateSyllabusFromImage(
          imageBase64,
          imageMime,
          imageName
        );
        onSyllabusGenerated(payload, usedGemini);
        setImagePreview(null);
        setImageBase64(null);
        setImageName('');
        onClose();
      } finally {
        setIsGenerating(false);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="syllabus-modal-title"
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-2xl rounded-xl border border-[#e5e5e2] dark:border-[#303030] bg-white dark:bg-[#1e1e1e] text-[#1f1f1d] dark:text-[#ebebea] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#ecece9] dark:border-[#2c2c2c] flex items-center justify-between">
          <div>
            <h2 id="syllabus-modal-title" className="text-base font-semibold">
              Upload Syllabus → Auto-Organized Folder
            </h2>
            <p className="text-xs text-[#6f6f6a] dark:text-[#9b9b96] mt-0.5">
              Extract units into structured Markdown notes, SVG diagrams, flashcards, and quizzes.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close syllabus modal"
            className="p-1.5 rounded-md text-[#6f6f6a] hover:bg-[#f2f2ef] dark:hover:bg-[#2c2c2c] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-4">
          <div
            className="grid grid-cols-2 p-1 rounded-lg bg-[#f2f2ef] dark:bg-[#262626]"
            role="tablist"
            aria-label="Syllabus input mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'text'}
              onClick={() => {
                setTab('text');
                setError(null);
              }}
              className={`inline-flex items-center justify-center gap-2 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                tab === 'text'
                  ? 'bg-white dark:bg-[#191919] text-[#1f1f1d] dark:text-[#f5f5f4] shadow-xs'
                  : 'text-[#6f6f6a] dark:text-[#9b9b96]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Paste Syllabus Text</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'image'}
              onClick={() => {
                setTab('image');
                setError(null);
              }}
              className={`inline-flex items-center justify-center gap-2 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                tab === 'image'
                  ? 'bg-white dark:bg-[#191919] text-[#1f1f1d] dark:text-[#f5f5f4] shadow-xs'
                  : 'text-[#6f6f6a] dark:text-[#9b9b96]'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Upload Syllabus Image</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {tab === 'text' ? (
            <>
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-[#5c5c57] dark:text-[#a8a8a2]">
                  1-Click Sample Syllabus Presets
                </div>
                <div className="flex flex-wrap gap-2">
                  {SYLLABUS_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setSyllabusText(preset.syllabusText);
                        setError(null);
                      }}
                      className="px-3 py-1.5 text-xs font-medium rounded-md border border-[#dededc] dark:border-[#343434] bg-[#fbfbfa] dark:bg-[#242424] hover:bg-[#f0f0ed] dark:hover:bg-[#2e2e2e] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {preset.subjectName} ({preset.courseCode})
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="syllabus-textarea"
                  className="block text-xs font-medium text-[#5c5c57] dark:text-[#a8a8a2] mb-1.5"
                >
                  Syllabus Outline
                </label>
                <textarea
                  id="syllabus-textarea"
                  value={syllabusText}
                  onChange={(e) => setSyllabusText(e.target.value)}
                  rows={8}
                  placeholder="Course: Distributed Systems (CS-408)&#10;Unit 1: Logical Clocks & Consensus (Raft, Paxos)&#10;Unit 2: Sharding, Consistent Hashing & Replication..."
                  className="w-full p-3.5 font-mono text-xs leading-relaxed rounded-lg border border-[#dededc] dark:border-[#343434] bg-[#fbfbfa] dark:bg-[#191919] text-[#1f1f1d] dark:text-[#ebebea] focus:outline-none focus:border-[#2563eb]"
                />
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <label
                htmlFor="syllabus-file-input"
                className="flex flex-col items-center justify-center p-8 rounded-lg border-2 border-dashed border-[#dededc] dark:border-[#363636] bg-[#fbfbfa] dark:bg-[#191919] hover:border-[#b5b5b0] dark:hover:border-[#4c4c4c] transition-colors cursor-pointer text-center"
              >
                <Upload className="w-6 h-6 text-[#6f6f6a] dark:text-[#9b9b96] mb-2" />
                <span className="text-sm font-medium text-[#1f1f1d] dark:text-[#f5f5f4]">
                  {imageName || 'Click to choose a syllabus screenshot (PNG, JPG, WebP)'}
                </span>
                <span className="text-xs text-[#6f6f6a] dark:text-[#9b9b96] mt-1">
                  Gemini multimodal OCR extracts course units, formulas, and study cards automatically.
                </span>
                <input
                  id="syllabus-file-input"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>

              {imagePreview && (
                <div className="rounded-lg border border-[#e5e5e2] dark:border-[#323232] overflow-hidden bg-[#f7f7f5] dark:bg-[#141414]">
                  <img
                    src={imagePreview}
                    alt="Uploaded syllabus preview"
                    className="max-h-48 w-full object-contain mx-auto"
                  />
                </div>
              )}
            </div>
          )}

          {error && (
            <p role="alert" className="text-xs text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#ecece9] dark:border-[#2c2c2c] bg-[#fbfbfa] dark:bg-[#1b1b1b] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-[#dededc] dark:border-[#343434] bg-white dark:bg-[#242424] hover:bg-[#f2f2ef] dark:hover:bg-[#2e2e2e] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void handleGenerate()}
            disabled={isGenerating}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#1f1f1d] dark:bg-[#ebebea] text-white dark:text-[#191919] hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {isGenerating
                ? 'Generating Folder & Notes…'
                : 'Generate Folder, Notes & Study Kit'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

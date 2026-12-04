import React, { useEffect, useState } from 'react';
import { RotateCcw, Sparkles, X } from 'lucide-react';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  onResetWorkspace: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  onResetWorkspace,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (open) {
      setConfirmReset(false);
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg rounded-xl border border-[#e5e5e2] dark:border-[#303030] bg-white dark:bg-[#1e1e1e] text-[#1f1f1d] dark:text-[#ebebea] shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#ecece9] dark:border-[#2c2c2c] flex items-center justify-between">
          <div>
            <h2 id="settings-modal-title" className="text-base font-semibold">
              Workspace Settings
            </h2>
            <p className="text-xs text-[#6f6f6a] dark:text-[#9b9b96] mt-0.5">
              AI engine configuration and local browser storage controls.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings modal"
            className="p-1.5 rounded-md text-[#6f6f6a] hover:bg-[#f2f2ef] dark:hover:bg-[#2c2c2c] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Managed Server-Side Gemini Info */}
          <div className="p-4 rounded-lg border border-[#e8e8e6] dark:border-[#2e2e2e] bg-[#fbfbfa] dark:bg-[#222222] space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1f1f1d] dark:text-[#f5f5f4]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Server-Managed Gemini AI</span>
            </div>
            <p className="text-xs leading-relaxed text-[#6f6f6a] dark:text-[#9b9b96]">
              All syllabus OCR, note enhancements, diagram generation, flashcards, quizzes, and
              tutor sessions are routed automatically through the Norik server so every visitor has
              instant access with zero setup.
            </p>
          </div>

          {/* Reset Demo Data */}
          <div className="pt-5 border-t border-[#ecece9] dark:border-[#2c2c2c] space-y-2.5">
            <div className="text-xs font-semibold text-[#1f1f1d] dark:text-[#f5f5f4]">
              Local Workspace Storage
            </div>
            <p className="text-xs text-[#6f6f6a] dark:text-[#9b9b96]">
              Your folders, notes, flashcards, quiz history, and tutor messages are saved privately
              in browser storage. Restore the 3 pre-seeded engineering subjects anytime below.
            </p>

            {confirmReset ? (
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onResetWorkspace();
                    setConfirmReset(false);
                    onClose();
                  }}
                  className="px-3.5 py-1.5 text-xs font-medium rounded-md bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3.5 py-1.5 text-xs font-medium rounded-md border border-[#dededc] dark:border-[#343434] hover:bg-[#f2f2ef] dark:hover:bg-[#2c2c2c] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md border border-[#dededc] dark:border-[#343434] hover:bg-[#f2f2ef] dark:hover:bg-[#2c2c2c] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Demo Workspace</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

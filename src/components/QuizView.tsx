import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  NoteItem,
  QuizAttempt,
  QuizQuestion,
  SubjectFolder,
} from '../types/norik';
import { generateQuizForSubject } from '../utils/geminiService';
import { formatRelativeDate, gradeQuizSession } from '../utils/workspaceLogic';

interface QuizViewProps {
  quizzes: QuizQuestion[];
  quizAttempts: QuizAttempt[];
  folders: SubjectFolder[];
  notes: NoteItem[];
  onRecordAttempt: (attempt: Omit<QuizAttempt, 'id'>) => void;
  onAddQuizQuestions: (questions: Omit<QuizQuestion, 'id'>[]) => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  quizzes,
  quizAttempts,
  folders,
  notes,
  onRecordAttempt,
  onAddQuizQuestions,
}) => {
  const [selectedFolder, setSelectedFolder] = useState<string>('all');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const folderMap = new Map(folders.map((f) => [f.id, f.name]));
  const activeQuestions =
    selectedFolder === 'all'
      ? quizzes
      : quizzes.filter((q) => q.folderId === selectedFolder);

  useEffect(() => {
    setSelectedAnswers({});
    setIsSubmitted(false);
  }, [selectedFolder]);

  const answeredCount = activeQuestions.filter(
    (q) => selectedAnswers[q.id] !== undefined
  ).length;

  const currentResult = gradeQuizSession(activeQuestions, selectedAnswers);

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (isSubmitted || selectedAnswers[questionId] !== undefined) return;
    const nextAnswers = { ...selectedAnswers, [questionId]: optionIdx };
    setSelectedAnswers(nextAnswers);

    const allAnswered = activeQuestions.every((q) => nextAnswers[q.id] !== undefined);
    if (allAnswered && activeQuestions.length > 0) {
      const finalGrade = gradeQuizSession(activeQuestions, nextAnswers);
      setIsSubmitted(true);
      onRecordAttempt({
        folderId: selectedFolder,
        score: finalGrade.score,
        total: finalGrade.total,
        percentage: finalGrade.percentage,
        completedAt: new Date().toISOString(),
      });
    }
  };

  const handleRetry = () => {
    setSelectedAnswers({});
    setIsSubmitted(false);
  };

  const handleGenerateQuiz = async () => {
    const targetFolder =
      selectedFolder !== 'all'
        ? folders.find((f) => f.id === selectedFolder)
        : folders[0];
    if (!targetFolder) return;

    setIsGenerating(true);
    setStatusMessage(null);
    try {
      const subjectNotes = notes.filter((n) => n.folderId === targetFolder.id);
      const { questions, usedGemini } = await generateQuizForSubject(
        targetFolder.id,
        targetFolder.name,
        subjectNotes
      );
      onAddQuizQuestions(questions);
      setSelectedFolder(targetFolder.id);
      setSelectedAnswers({});
      setIsSubmitted(false);
      setStatusMessage(
        usedGemini
          ? `Added ${questions.length} new Gemini exam questions for ${targetFolder.name}.`
          : `Added ${questions.length} new engineering questions for ${targetFolder.name}.`
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-8 pb-20 space-y-6">
      {/* Header */}
      <div className="pb-5 border-b border-[#ecece9] dark:border-[#2a2a2a] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#6f6f6a] dark:text-[#9b9b96]">
            Instant Grading · Technical Explanations
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#1f1f1d] dark:text-[#f5f5f4] mt-1">
            Engineering Quiz
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#dededc] dark:border-[#343434] bg-white dark:bg-[#222222] text-[#1f1f1d] dark:text-[#ebebea] hover:bg-[#f2f2ef] dark:hover:bg-[#2d2d2d] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
          <button
            type="button"
            onClick={handleGenerateQuiz}
            disabled={isGenerating || folders.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#1f1f1d] dark:bg-[#ebebea] text-white dark:text-[#191919] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isGenerating ? 'Generating…' : 'New Quiz'}</span>
          </button>
        </div>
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
        aria-label="Filter quiz questions by subject"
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
          All Subjects ({quizzes.length})
        </button>
        {folders.map((folder) => {
          const count = quizzes.filter((q) => q.folderId === folder.id).length;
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

      {/* Live Progress / Completed Score Summary */}
      {isSubmitted ? (
        <div
          role="region"
          aria-label="Quiz score summary"
          className="p-5 rounded-lg border border-[#d6d6d2] dark:border-[#383838] bg-[#f7f7f5] dark:bg-[#222222] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <div className="text-xs text-[#6f6f6a] dark:text-[#9b9b96]">
              Session Complete · Recorded to Dashboard Average
            </div>
            <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#1f1f1d] dark:text-[#f5f5f4]">
              {currentResult.score} / {currentResult.total} ({currentResult.percentage}%)
            </div>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#1f1f1d] dark:bg-[#ebebea] text-white dark:text-[#191919] hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retry Quiz</span>
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between text-xs text-[#6f6f6a] dark:text-[#9b9b96] font-mono tabular-nums">
          <span>
            Answered {answeredCount} of {activeQuestions.length} questions
          </span>
          <span>
            Current score: {currentResult.score}/{answeredCount || 0}
          </span>
        </div>
      )}

      {/* Question Cards */}
      {activeQuestions.length === 0 ? (
        <div className="p-12 rounded-lg border border-dashed border-[#dededc] dark:border-[#343434] text-center space-y-2">
          <h2 className="text-sm font-semibold text-[#1f1f1d] dark:text-[#f5f5f4]">
            No quiz questions for this subject yet
          </h2>
          <p className="text-xs text-[#6f6f6a] dark:text-[#9b9b96]">
            Click New Quiz above to generate engineering exam questions from your notes.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {activeQuestions.map((q, qIdx) => {
            const picked = selectedAnswers[q.id];
            const hasAnswered = picked !== undefined;
            const isCorrect = picked === q.correctIndex;

            return (
              <div
                key={q.id}
                className="p-5 rounded-lg border border-[#e8e8e6] dark:border-[#2e2e2e] bg-white dark:bg-[#1e1e1e] space-y-4"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#6f6f6a] dark:text-[#9b9b96]">
                  <span className="font-mono tabular-nums">
                    Question {qIdx + 1} · {folderMap.get(q.folderId) ?? 'Engineering'}
                  </span>
                  {hasAnswered && (
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${
                        isCorrect
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Correct</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Incorrect</span>
                        </>
                      )}
                    </span>
                  )}
                </div>

                <h2 className="text-[15px] font-semibold leading-snug text-[#1f1f1d] dark:text-[#f5f5f4]">
                  {q.question}
                </h2>

                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = picked === optIdx;
                    const isRightOption = optIdx === q.correctIndex;

                    let styleClass =
                      'border-[#e5e5e2] dark:border-[#323232] bg-[#fbfbfa] dark:bg-[#222222] hover:border-[#c9c9c4] dark:hover:border-[#464646] text-[#2f2f2c] dark:text-[#d8d8d4]';

                    if (hasAnswered) {
                      if (isRightOption) {
                        styleClass =
                          'border-emerald-600/60 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 font-medium';
                      } else if (isPicked && !isRightOption) {
                        styleClass =
                          'border-red-500/60 bg-red-50/70 dark:bg-red-950/30 text-red-900 dark:text-red-200';
                      } else {
                        styleClass =
                          'border-[#ecece9] dark:border-[#2c2c2c] bg-transparent text-[#8a8a84] dark:text-[#787872]';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={hasAnswered}
                        onClick={() => handleSelectOption(q.id, optIdx)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-sm transition-colors flex items-center justify-between gap-3 ${styleClass} ${
                          hasAnswered ? 'cursor-default' : 'cursor-pointer'
                        }`}
                      >
                        <span className="flex items-start gap-2.5">
                          <span className="font-mono text-xs opacity-70 mt-0.5">
                            {String.fromCharCode(65 + optIdx)}.
                          </span>
                          <span>{opt}</span>
                        </span>
                        {hasAnswered && isRightOption && (
                          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        )}
                        {hasAnswered && isPicked && !isRightOption && (
                          <XCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {hasAnswered && (
                  <div className="p-3.5 rounded-md border border-[#e8e8e6] dark:border-[#2e2e2e] bg-[#f7f7f5] dark:bg-[#222222] text-xs leading-relaxed text-[#42423e] dark:text-[#c8c8c3]">
                    <span className="font-semibold text-[#1f1f1d] dark:text-[#f5f5f4]">
                      Explanation:{' '}
                    </span>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Recent Attempts Table */}
      {quizAttempts.length > 0 && (
        <section className="pt-4 border-t border-[#ecece9] dark:border-[#2a2a2a] space-y-3">
          <h2 className="text-sm font-semibold text-[#1f1f1d] dark:text-[#f5f5f4]">
            Recent Quiz History
          </h2>
          <div className="rounded-lg border border-[#e8e8e6] dark:border-[#2e2e2e] divide-y divide-[#f0f0ed] dark:divide-[#282828] bg-white dark:bg-[#1e1e1e]">
            {quizAttempts.slice(0, 5).map((a) => (
              <div
                key={a.id}
                className="px-4 py-2.5 flex items-center justify-between text-xs"
              >
                <span className="text-[#2f2f2c] dark:text-[#d8d8d4] font-medium">
                  {a.folderId === 'all'
                    ? 'All Engineering Subjects'
                    : folderMap.get(a.folderId) ?? 'Engineering Quiz'}
                </span>
                <div className="flex items-center gap-3 font-mono tabular-nums text-[#6f6f6a] dark:text-[#9b9b96]">
                  <span>
                    {a.score}/{a.total} ({a.percentage}%)
                  </span>
                  <span>{formatRelativeDate(a.completedAt)}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

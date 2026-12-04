import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_WORKSPACE_STATE, SYLLABUS_PRESETS } from '../data/seedData';
import {
  applyGeneratedSyllabusToWorkspace,
  buildLocalSyllabusPayload,
  computeDashboardKpis,
  computeFlashcardProgress,
  computeSubjectCoverage,
  gradeQuizSession,
  parseMarkdownBlocks,
  pickDiagramTypeForTopic,
  searchNotes,
} from './workspaceLogic';

test('computeDashboardKpis calculates accurate totals and averages from seed state', () => {
  const kpis = computeDashboardKpis(INITIAL_WORKSPACE_STATE);
  assert.equal(kpis.totalFolders, 3);
  assert.equal(kpis.totalNotes, 6);
  assert.equal(kpis.totalFlashcards, 8);
  assert.equal(kpis.masteredFlashcards, 4);
  assert.equal(kpis.flashcardMasteryPercent, 50);
  assert.equal(kpis.quizAveragePercent, 84); // Math.round((100 + 67) / 2)
});

test('computeSubjectCoverage returns per-folder note, flashcard, and quiz counts', () => {
  const rows = computeSubjectCoverage(INITIAL_WORKSPACE_STATE);
  assert.equal(rows.length, 3);
  const cn = rows.find((r) => r.folderId === 'folder-cn');
  assert.ok(cn);
  assert.equal(cn.notes, 2);
  assert.equal(cn.flashcards, 3);
  assert.equal(cn.quizzes, 3);
});

test('searchNotes matches titles, subjects, and note body content', () => {
  const tlbHits = searchNotes(
    INITIAL_WORKSPACE_STATE.notes,
    INITIAL_WORKSPACE_STATE.folders,
    'TLB'
  );
  assert.ok(tlbHits.length >= 1);
  assert.equal(tlbHits[0].note.id, 'note-os-2');

  const subjectHits = searchNotes(
    INITIAL_WORKSPACE_STATE.notes,
    INITIAL_WORKSPACE_STATE.folders,
    'Computer Networks'
  );
  assert.equal(subjectHits.length, 2);
});

test('gradeQuizSession computes score and percentage accurately', () => {
  const cnQuestions = INITIAL_WORKSPACE_STATE.quizzes.filter(
    (q) => q.folderId === 'folder-cn'
  );
  const result = gradeQuizSession(cnQuestions, {
    'q-cn-1': 1, // correct
    'q-cn-2': 0, // incorrect
    'q-cn-3': 2, // correct
  });
  assert.equal(result.total, 3);
  assert.equal(result.score, 2);
  assert.equal(result.percentage, 67);
});

test('parseMarkdownBlocks distinguishes headings, formulas, callouts, lists, and code blocks', () => {
  const sample = `## Title\n\nIntro paragraph.\n\n> [!FORMULA]\n> E = mc^2\n\n- Item A\n- Item B\n\n\`\`\`ts\nconst x = 1;\n\`\`\``;
  const blocks = parseMarkdownBlocks(sample);
  assert.deepEqual(
    blocks.map((b) => b.type),
    ['h2', 'paragraph', 'formula', 'list', 'code']
  );
  assert.equal(blocks[2].content, 'E = mc^2');
  assert.equal(blocks[4].language, 'ts');
});

test('buildLocalSyllabusPayload and applyGeneratedSyllabusToWorkspace create complete subject tree', () => {
  const preset = SYLLABUS_PRESETS[0];
  const payload = buildLocalSyllabusPayload(preset.syllabusText);
  assert.equal(payload.subjectName, 'Database Management Systems');
  assert.equal(payload.courseCode, 'CS-310');
  assert.equal(payload.units.length, 3);
  assert.equal(payload.flashcards.length, 3);
  assert.equal(payload.quizzes.length, 3);

  const { nextState, newFolderId, firstNoteId } = applyGeneratedSyllabusToWorkspace(
    INITIAL_WORKSPACE_STATE,
    payload
  );
  assert.equal(nextState.folders.length, INITIAL_WORKSPACE_STATE.folders.length + 1);
  assert.equal(nextState.notes.length, INITIAL_WORKSPACE_STATE.notes.length + 3);
  assert.ok(newFolderId.startsWith('folder-'));
  assert.ok(firstNoteId.startsWith('note-'));
});

test('pickDiagramTypeForTopic selects domain-matched diagrams and flashcard progress computes correctly', () => {
  assert.equal(pickDiagramTypeForTopic('TCP Congestion Control & OSI'), 'osi-layers');
  assert.equal(pickDiagramTypeForTopic('OS Kernel Scheduler & Mutex'), 'os-process-states');
  assert.equal(pickDiagramTypeForTopic('Multilayer Perceptron Backpropagation'), 'neural-network');
  assert.equal(pickDiagramTypeForTopic('AVL Tree & Graph Traversal'), 'dsa-tree');

  const progress = computeFlashcardProgress(INITIAL_WORKSPACE_STATE.flashcards);
  assert.equal(progress.mastered, 4);
  assert.equal(progress.learning, 4);
  assert.equal(progress.percent, 50);
});

// Der gesamte Spielstand: ein Eintrag pro Spieler.
import { newProgress, newTurn } from './game.js';
import { normalizeMark, quizFingerprint } from './share.js';

/**
 * quiz: Fingerabdruck des Fragenkatalogs. Passt er beim Laden nicht mehr (andere Fragen),
 * beginnt alles frisch, damit keine Ergebnisse zu alten Fragen hängen bleiben.
 * revealed: Welche Siegerehrung auf diesem Gerät schon enthüllt wurde (siehe revealKey).
 */
export function createState(quiz) {
  return {
    quiz: quizFingerprint(quiz),
    players: Object.fromEntries(quiz.players.map((player) => [player.id, newProgress()])),
    revealed: null,
  };
}

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isTime = (value) => value === null || Number.isFinite(value);

/**
 * Bringt einen geladenen (evtl. veralteten oder kaputten) Spielstand in Form.
 * Gehört er zu einem anderen Fragenkatalog (z. B. noch zu den Beispielfragen),
 * wird er verworfen: Ein „fertiges“ Quiz ohne passende Antworten hätte sonst 0 Punkte.
 */
export function sanitizeState(raw, quiz) {
  const state = createState(quiz);
  if (!isObject(raw) || !isObject(raw.players) || raw.quiz !== state.quiz) return state;
  if (typeof raw.revealed === 'string') state.revealed = raw.revealed;
  for (const player of quiz.players) {
    const record = raw.players[player.id];
    if (!isObject(record)) continue;
    if (record.imported) {
      if (record.status === 'done' && isObject(record.summary) && Array.isArray(record.summary.perQuestion)) {
        const perQuestion = record.summary.perQuestion.map(normalizeMark);
        const partialCount = perQuestion.filter((mark) => mark === 'partial').length;
        state.players[player.id] = { ...record, summary: { ...record.summary, perQuestion, partialCount } };
      }
      continue;
    }
    state.players[player.id] = sanitizeProgress(record, quiz);
  }
  return state;
}

/** Prüft einen (lokal gespeicherten oder von einem anderen Gerät geladenen) Fortschritt. */
export function sanitizeProgress(record, quiz) {
  if (!isObject(record)) return newProgress();
  if (!['ready', 'playing', 'done'].includes(record.status)) return newProgress();
  const ids = new Set(quiz.questions.map((question) => question.id));
  const answers = {};
  if (isObject(record.answers)) {
    for (const [id, answer] of Object.entries(record.answers)) {
      if (!ids.has(id) || !isObject(answer) || typeof answer.correct !== 'boolean') continue;
      const credit = typeof answer.credit === 'number' && answer.credit >= 0 && answer.credit <= 1
        ? answer.credit : (answer.correct ? 1 : 0);
      answers[id] = { ...answer, credit };
    }
  }
  const jokers = {};
  if (isObject(record.jokers)) {
    for (const [id, questionId] of Object.entries(record.jokers)) {
      if (typeof questionId === 'string') jokers[id] = questionId;
    }
  }
  const progress = {
    ...newProgress(),
    status: record.status,
    answers,
    jokers,
    startedAt: isTime(record.startedAt) ? record.startedAt : null,
    finishedAt: isTime(record.finishedAt) ? record.finishedAt : null,
    updatedAt: isTime(record.updatedAt) ? record.updatedAt : null,
    playMs: Number.isFinite(record.playMs) && record.playMs >= 0 ? record.playMs : null,
  };
  if (progress.status === 'done') return { ...progress, index: quiz.questions.length };
  if (progress.status === 'ready') return newProgress();

  // Läuft gerade: an der gespeicherten Frage weitermachen (sofern es sie noch gibt).
  const index = Number.isInteger(record.index) ? Math.min(Math.max(record.index, 0), quiz.questions.length) : 0;
  if (index >= quiz.questions.length) {
    return { ...progress, status: 'done', index, finishedAt: progress.finishedAt ?? Date.now() };
  }
  const question = quiz.questions[index];
  const turnMatches = isObject(record.turn) && record.turn.questionId === question.id;
  const turn = turnMatches ? { ...newTurn(question), ...record.turn } : newTurn(question);
  turn.answered = Boolean(answers[question.id]);
  return { ...progress, index, turn };
}

export function updatePlayer(state, playerId, progress) {
  return { ...state, players: { ...state.players, [playerId]: progress } };
}

export function resetPlayer(state, playerId) {
  return updatePlayer(state, playerId, newProgress());
}

/**
 * Übernimmt ein per Link geteiltes Ergebnis.
 * status: 'imported' | 'unchanged' | 'own-result' | 'unknown-player' | 'mismatch'
 */
export function importResult(state, quiz, decoded) {
  if (!quiz.players.some((player) => player.id === decoded.playerId)) return { state, status: 'unknown-player' };
  if (decoded.fingerprint !== quizFingerprint(quiz)) return { state, status: 'mismatch' };
  const current = state.players[decoded.playerId];
  if (current?.status === 'done' && !current.imported) return { state, status: 'own-result' };
  if (current?.imported && JSON.stringify(current.summary) === JSON.stringify(decoded.summary)) {
    return { state, status: 'unchanged' };
  }
  const record = { status: 'done', imported: true, summary: decoded.summary, importedAt: Date.now() };
  return { state: updatePlayer(state, decoded.playerId, record), status: 'imported' };
}

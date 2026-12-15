// Spielablauf eines Spielers als reine Funktionen: Jede Funktion bekommt den
// bisherigen Fortschritt und gibt einen neuen zurück (nichts wird verändert).
import { correctIndices, isCorrect, isResponseComplete, numberDirection, parseNumber } from './answers.js';
import { JOKER_IDS, hintFor, katanaCuts, remainingWrongIndices } from './jokers.js';
import { shuffle } from './random.js';

export const DEFAULT_POINTS = 10;

export function questionPoints(quiz, question) {
  return question.points ?? quiz.pointsPerQuestion ?? DEFAULT_POINTS;
}

export function maxScore(quiz) {
  return quiz.questions.reduce((sum, question) => sum + questionPoints(quiz, question), 0);
}

export function enabledJokers(quiz) {
  return (quiz.jokers ?? JOKER_IDS).filter((id) => JOKER_IDS.includes(id));
}

export function newProgress() {
  return { status: 'ready', index: 0, answers: {}, jokers: {}, turn: null, startedAt: null, finishedAt: null };
}

export function newTurn(question) {
  if (!question) return null;
  return { questionId: question.id, eliminated: [], hint: null, darumaArmed: false, retry: null, answered: false };
}

export function currentQuestion(progress, quiz) {
  return progress.status === 'playing' ? (quiz.questions[progress.index] ?? null) : null;
}

export function startQuiz(progress, quiz, now = Date.now()) {
  if (progress.status !== 'ready') return progress;
  return { ...newProgress(), status: 'playing', startedAt: now, turn: newTurn(quiz.questions[0]) };
}

/** Reihenfolge, in der die Antwortmöglichkeiten angezeigt werden (pro Spieler gemischt). */
export function optionOrder(quiz, playerId, question) {
  const indices = question.options.map((_, index) => index);
  if (quiz.shuffleOptions === false || question.shuffle === false) return indices;
  return shuffle(indices, `${playerId}:${question.id}:order`);
}

/** Zustand eines Jokers für die aktuelle Frage. */
export function jokerState(progress, quiz, jokerId) {
  const question = currentQuestion(progress, quiz);
  const usedOn = progress.jokers[jokerId] ?? null;
  const state = { used: usedOn !== null, activeHere: usedOn !== null && usedOn === question?.id, available: false };
  if (!enabledJokers(quiz).includes(jokerId) || state.used || !question || !progress.turn || progress.turn.answered) {
    return state;
  }
  if (jokerId === 'katana') state.available = katanaCuts(question, progress.turn.eliminated) > 0;
  if (jokerId === 'omikuji') state.available = hintFor(question) !== null;
  if (jokerId === 'daruma') state.available = true;
  return state;
}

export function useJoker(progress, quiz, playerId, jokerId) {
  if (!jokerState(progress, quiz, jokerId).available) return progress;
  const question = currentQuestion(progress, quiz);
  const turn = { ...progress.turn };
  const seed = `${playerId}:${question.id}:${jokerId}`;
  if (jokerId === 'katana') {
    const cuts = katanaCuts(question, turn.eliminated);
    const cut = shuffle(remainingWrongIndices(question, turn.eliminated), seed).slice(0, cuts);
    turn.eliminated = [...turn.eliminated, ...cut];
  } else if (jokerId === 'omikuji') {
    turn.hint = hintFor(question, seed);
  } else if (jokerId === 'daruma') {
    turn.darumaArmed = true;
  }
  return { ...progress, turn, jokers: { ...progress.jokers, [jokerId]: question.id } };
}

/**
 * Wertet eine Antwort aus.
 * outcome: 'correct' | 'wrong' | 'retry' (Daruma schenkt einen zweiten Versuch) | null (nichts passiert)
 */
export function submitAnswer(progress, quiz, response) {
  const question = currentQuestion(progress, quiz);
  const turn = progress.turn;
  if (!question || !turn || turn.answered || !isResponseComplete(question, response)) {
    return { progress, outcome: null };
  }
  const stored = question.type === 'number' ? parseNumber(response)
    : question.type === 'text' ? String(response).trim()
      : question.type === 'multiple' ? [...response].sort((a, b) => a - b)
        : response;
  if (question.type !== 'text' && question.type !== 'number' && invalidChoice(question, stored, turn)) {
    return { progress, outcome: null };
  }
  const correct = isCorrect(question, stored);

  if (!correct && turn.darumaArmed && !turn.retry) {
    const retry = { response: stored, direction: question.type === 'number' ? numberDirection(question, stored) : null };
    const eliminated = question.type === 'single' ? [...turn.eliminated, stored] : turn.eliminated;
    return { progress: { ...progress, turn: { ...turn, retry, eliminated } }, outcome: 'retry' };
  }

  const jokers = Object.keys(progress.jokers).filter((id) => progress.jokers[id] === question.id);
  const answer = { response: stored, correct, jokers, tries: turn.retry ? 2 : 1 };
  return {
    progress: { ...progress, answers: { ...progress.answers, [question.id]: answer }, turn: { ...turn, answered: true } },
    outcome: correct ? 'correct' : 'wrong',
  };
}

function invalidChoice(question, response, turn) {
  const choices = Array.isArray(response) ? response : [response];
  return choices.some((index) => !Number.isInteger(index) || index < 0 || index >= question.options.length
    || turn.eliminated.includes(index));
}

export function nextQuestion(progress, quiz, now = Date.now()) {
  if (progress.status !== 'playing' || !progress.turn?.answered) return progress;
  const index = progress.index + 1;
  if (index >= quiz.questions.length) {
    return { ...progress, index, status: 'done', turn: null, finishedAt: now };
  }
  return { ...progress, index, turn: newTurn(quiz.questions[index]) };
}

/** Punkte und Statistik eines (lokal gespielten) Fortschritts. */
export function summarize(progress, quiz) {
  const perQuestion = quiz.questions.map((question) => progress.answers[question.id]?.correct ?? null);
  const score = quiz.questions.reduce(
    (sum, question) => sum + (progress.answers[question.id]?.correct ? questionPoints(quiz, question) : 0),
    0,
  );
  return {
    score,
    maxScore: maxScore(quiz),
    correctCount: perQuestion.filter((value) => value === true).length,
    total: quiz.questions.length,
    jokersUsed: Object.keys(progress.jokers).length,
    perQuestion,
    durationMs: progress.startedAt && progress.finishedAt ? progress.finishedAt - progress.startedAt : null,
    finishedAt: progress.finishedAt,
  };
}

/** Endergebnis eines Spielers – lokal gespielt oder per Link übernommen – oder null. */
export function finalSummary(record, quiz) {
  if (!record || record.status !== 'done') return null;
  return record.imported ? record.summary : summarize(record, quiz);
}

/** Die richtigen Antworten einer Auswahlfrage (für die Anzeige nach dem Antworten). */
export function correctOptionSet(question) {
  return new Set(question.type === 'single' || question.type === 'multiple' ? correctIndices(question) : []);
}

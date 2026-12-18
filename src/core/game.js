// Spielablauf eines Spielers als reine Funktionen: Jede Funktion bekommt den
// bisherigen Fortschritt und gibt einen neuen zurück (nichts wird verändert).
import { correctIndices, evaluate, isResponseComplete, numberDirection, parseNumber } from './answers.js';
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

/**
 * updatedAt: wann zuletzt gespielt wurde. playMs: reine Spielzeit ohne Pausen (siehe stamp).
 */
export function newProgress() {
  return {
    status: 'ready', index: 0, answers: {}, jokers: {}, turn: null, startedAt: null, finishedAt: null, updatedAt: null, playMs: null,
  };
}

/** Länger als so lange an einer Frage zählt nicht mehr als Spielzeit (Handy weggelegt). */
export const MAX_THINKING_MS = 5 * 60_000;

/**
 * Versieht einen neuen Fortschritt mit Zeitstempel und zählt die Spielzeit seit dem letzten
 * Schritt dazu. since: seit wann wieder gespielt wird (z. B. nach einer Pause), davor zählt nichts.
 */
export function stamp(previous, next, now = Date.now(), since = null) {
  const from = Math.max(previous?.updatedAt ?? 0, since ?? 0);
  const gap = from ? Math.min(Math.max(0, now - from), MAX_THINKING_MS) : 0;
  return { ...next, updatedAt: now, playMs: (previous?.playMs ?? 0) + gap };
}

const STATUS_ORDER = { ready: 0, playing: 1, done: 2 };
const progressSteps = (progress) => [
  STATUS_ORDER[progress.status] ?? 0,
  Object.keys(progress.answers ?? {}).length,
  progress.index ?? 0,
  Object.keys(progress.jokers ?? {}).length,
  progress.turn?.retry ? 1 : 0,
];

/**
 * Welcher von zwei Spielständen desselben Spielers ist weiter? > 0: a, < 0: b, 0: gleich weit.
 * Im Spiel geht es nur vorwärts (Antworten, nächste Frage, Joker), Uhrzeiten braucht es dafür nicht.
 */
export function compareProgress(a, b) {
  const [x, y] = [progressSteps(a), progressSteps(b)];
  const step = x.findIndex((value, index) => value !== y[index]);
  return step < 0 ? 0 : Math.sign(x[step] - y[step]);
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
  if (jokerId === 'omikuji') state.available = hintFor(question, question.id, progress.turn.eliminated) !== null;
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
    turn.hint = hintFor(question, seed, turn.eliminated);
  } else if (jokerId === 'daruma') {
    turn.darumaArmed = true;
  }
  return { ...progress, turn, jokers: { ...progress.jokers, [jokerId]: question.id } };
}

/**
 * Wertet eine Antwort aus.
 * outcome: 'correct' | 'partial' (Teilpunkte) | 'wrong'
 *        | 'retry' (Daruma schenkt einen zweiten Versuch) | null (nichts passiert)
 * Die Bewertung wird mitgespeichert – so ändert sich ein fertiges Ergebnis nicht mehr,
 * falls später jemand den Fragenkatalog korrigiert.
 */
export function submitAnswer(progress, quiz, response) {
  const question = currentQuestion(progress, quiz);
  const turn = progress.turn;
  if (!question || !turn || turn.answered || !isResponseComplete(question, response)) {
    return { progress, outcome: null };
  }
  const stored = question.type === 'number' ? parseNumber(response, question.unit)
    : question.type === 'text' ? String(response).trim()
      : question.type === 'multiple' ? [...response].sort((a, b) => a - b)
        : response;
  if (question.type !== 'text' && question.type !== 'number' && invalidChoice(question, stored, turn)) {
    return { progress, outcome: null };
  }
  const { credit, correct, typo } = evaluate(question, stored);

  if (!correct && turn.darumaArmed && !turn.retry) {
    const retry = { response: stored, direction: question.type === 'number' ? numberDirection(question, stored) : null };
    const eliminated = question.type === 'single' ? [...turn.eliminated, stored] : turn.eliminated;
    return { progress: { ...progress, turn: { ...turn, retry, eliminated } }, outcome: 'retry' };
  }

  // Beim Daruma zählt der bessere der beiden Versuche – der zweite Versuch kann also nichts kaputt machen.
  let best = { response: stored, credit, correct, typo };
  if (turn.retry) {
    const first = evaluate(question, turn.retry.response);
    if (first.credit > best.credit) best = { response: turn.retry.response, ...first };
  }
  const jokers = Object.keys(progress.jokers).filter((id) => progress.jokers[id] === question.id);
  const answer = { ...best, jokers, tries: turn.retry ? 2 : 1 };
  return {
    progress: { ...progress, answers: { ...progress.answers, [question.id]: answer }, turn: { ...turn, answered: true } },
    outcome: markFor(answer),
  };
}

/** Anteil der Punkte einer gespeicherten Antwort (ältere Spielstände kennen nur richtig/falsch). */
export function answerCredit(answer) {
  if (!answer) return 0;
  if (typeof answer.credit === 'number') return Math.min(1, Math.max(0, answer.credit));
  return answer.correct ? 1 : 0;
}

/** 'correct' | 'partial' | 'wrong' – oder null, wenn (noch) nicht beantwortet. */
export function markFor(answer) {
  if (!answer) return null;
  if (answer.correct) return 'correct';
  return answerCredit(answer) > 0 ? 'partial' : 'wrong';
}

/** Punkte für eine gespeicherte Antwort (bei Teilpunkten gerundet). */
export function answerPoints(quiz, question, answer) {
  return Math.round(answerCredit(answer) * questionPoints(quiz, question));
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

/**
 * Endet mit der Frage `index` ein Kapitel? Dann { done, next } mit den Kapitelnamen,
 * sonst null. Nach der letzten Frage und nach Kapiteln mit nur einer Frage (Vorwort)
 * gibt es keine Pause, da hat man ja gerade erst angefangen.
 */
export function chapterBreak(quiz, index) {
  const { questions } = quiz;
  const done = questions[index]?.category;
  const next = questions[index + 1]?.category;
  if (!done || !next || done === next) return null;
  if (questions[index - 1]?.category !== done) return null;
  return { done, next };
}

/**
 * Bei welcher Frage (Index) es nach einer Pause weitergeht. Ist die aktuelle schon beantwortet
 * (Pause nach dem Kapitel), ist es die nächste: Die Erklärung kennt man ja schon.
 */
export function resumeIndex(progress, quiz) {
  return Math.min(progress.index + (progress.turn?.answered ? 1 : 0), quiz.questions.length - 1);
}

/** Grobe Spieldauer in Minuten, auf zehn gerundet (etwa anderthalb Minuten pro Frage). */
export function estimatedMinutes(quiz) {
  return Math.max(10, Math.round((quiz.questions.length * 1.5) / 10) * 10);
}

/** Punkte und Statistik eines (lokal gespielten) Fortschritts. */
export function summarize(progress, quiz) {
  const perQuestion = quiz.questions.map((question) => markFor(progress.answers[question.id]));
  const score = quiz.questions.reduce(
    (sum, question) => sum + answerPoints(quiz, question, progress.answers[question.id]),
    0,
  );
  return {
    score,
    maxScore: maxScore(quiz),
    correctCount: perQuestion.filter((mark) => mark === 'correct').length,
    partialCount: perQuestion.filter((mark) => mark === 'partial').length,
    total: quiz.questions.length,
    jokersUsed: Object.keys(progress.jokers).length,
    perQuestion,
    // Reine Spielzeit; ältere Spielstände kennen nur Start und Ende.
    durationMs: progress.playMs ?? (progress.startedAt && progress.finishedAt ? progress.finishedAt - progress.startedAt : null),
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

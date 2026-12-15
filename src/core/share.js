// Ergebnis teilen: Spielen Mama und Papa auf verschiedenen Handys, schickt
// man sich das Ergebnis als Link. Öffnet man ihn, landet es im Duell.
// Dazu der Spielstand mitten im Quiz, damit man auf einem anderen Gerät weiterspielen kann.
import { hashString } from './random.js';

const VERSION = 1;

// Ein Zeichen pro Frage: richtig, halb (Teilpunkte), falsch, nicht beantwortet.
const MARK_CODES = { correct: '1', partial: 'h', wrong: '0' };
const CODE_MARKS = { 1: 'correct', h: 'partial', 0: 'wrong' };

/** Wandelt alte Markierungen (true/false) in die neuen um. */
export function normalizeMark(value) {
  if (value === true) return 'correct';
  if (value === false) return 'wrong';
  return ['correct', 'partial', 'wrong'].includes(value) ? value : null;
}

/** Kurzer Fingerabdruck des Fragenkatalogs, damit nur passende Ergebnisse übernommen werden. */
export function quizFingerprint(quiz) {
  return hashString(quiz.questions.map((question) => question.id).join('|')).toString(36);
}

function toBase64Url(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(code) {
  const base64 = code.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
}

export function encodeResult(playerId, summary, fingerprint) {
  const payload = {
    v: VERSION,
    p: playerId,
    s: summary.score,
    m: summary.maxScore,
    c: summary.correctCount,
    n: summary.total,
    j: summary.jokersUsed,
    r: summary.perQuestion.map((value) => MARK_CODES[normalizeMark(value)] ?? '-').join(''),
    d: summary.durationMs ?? null,
    t: summary.finishedAt ?? null,
    f: fingerprint,
  };
  return toBase64Url(JSON.stringify(payload));
}

// ─── Spielstand mitten im Quiz (zum Weiterspielen auf einem anderen Gerät) ───

const PROGRESS_KIND = 'spiel';

/** Code für einen laufenden Spielstand: liegt online, bis das Ergebnis ihn ersetzt. */
export function encodeProgress(playerId, progress, fingerprint) {
  const { status, index, answers, jokers, turn, startedAt, updatedAt, playMs } = progress;
  return toBase64Url(JSON.stringify({
    v: VERSION, k: PROGRESS_KIND, p: playerId, f: fingerprint,
    s: { status, index, answers, jokers, turn, startedAt, updatedAt, playMs },
  }));
}

/**
 * Liest einen Spielstand-Code: { playerId, fingerprint, progress } oder null.
 * progress ist noch ungeprüft (das macht sanitizeProgress mit dem Fragenkatalog).
 */
export function decodeProgress(code) {
  let payload;
  try {
    payload = JSON.parse(fromBase64Url(String(code)));
  } catch {
    return null;
  }
  const valid = payload && payload.v === VERSION && payload.k === PROGRESS_KIND
    && typeof payload.p === 'string' && payload.p.length > 0 && payload.p.length <= 40
    && typeof payload.f === 'string' && payload.s !== null && typeof payload.s === 'object' && !Array.isArray(payload.s);
  return valid ? { playerId: payload.p, fingerprint: payload.f, progress: payload.s } : null;
}

// ─── Zurückgesetzt ───

const RESET_KIND = 'neu';

/**
 * Merkzettel „hier wurde zurückgesetzt“ statt eines leeren Platzes: So erfahren auch andere
 * Geräte davon, statt ihren alten Spielstand einfach wieder hochzuladen.
 */
export function encodeReset(time) {
  return toBase64Url(JSON.stringify({ v: VERSION, k: RESET_KIND, t: time }));
}

/** Liest einen Zurückgesetzt-Merkzettel: { resetAt } oder null. */
export function decodeReset(code) {
  try {
    const payload = JSON.parse(fromBase64Url(String(code)));
    return payload && payload.v === VERSION && payload.k === RESET_KIND && Number.isFinite(payload.t) ? { resetAt: payload.t } : null;
  } catch {
    return null;
  }
}

const isCount = (value) => Number.isInteger(value) && value >= 0;
const isOptionalCount = (value) => value === null || isCount(value);

/** Liest einen Ergebnis-Code. Gibt { playerId, fingerprint, summary } oder null zurück. */
export function decodeResult(code) {
  let payload;
  try {
    payload = JSON.parse(fromBase64Url(String(code)));
  } catch {
    return null;
  }
  const valid = payload && payload.v === VERSION && payload.k === undefined
    && typeof payload.p === 'string' && payload.p.length > 0 && payload.p.length <= 40
    && [payload.s, payload.m, payload.c, payload.n, payload.j].every(isCount)
    && payload.s <= payload.m && payload.c <= payload.n
    && typeof payload.r === 'string' && payload.r.length === payload.n && /^[01h-]*$/.test(payload.r)
    && isOptionalCount(payload.d) && isOptionalCount(payload.t)
    && typeof payload.f === 'string';
  if (!valid) return null;
  const perQuestion = [...payload.r].map((char) => CODE_MARKS[char] ?? null);
  return {
    playerId: payload.p,
    fingerprint: payload.f,
    summary: {
      score: payload.s,
      maxScore: payload.m,
      correctCount: payload.c,
      partialCount: perQuestion.filter((mark) => mark === 'partial').length,
      total: payload.n,
      jokersUsed: payload.j,
      perQuestion,
      durationMs: payload.d,
      finishedAt: payload.t,
    },
  };
}

/** Link, der das Ergebnis beim Öffnen ins Duell übernimmt. */
export function shareUrl(baseUrl, code) {
  return `${baseUrl.split('#')[0]}#/import/${code}`;
}

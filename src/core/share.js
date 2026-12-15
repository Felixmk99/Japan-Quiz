// Ergebnis teilen: Spielen Mama und Papa auf verschiedenen Handys, schickt
// man sich das Ergebnis als Link. Öffnet man ihn, landet es im Duell.
import { hashString } from './random.js';

const VERSION = 1;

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
    r: summary.perQuestion.map((value) => (value === true ? '1' : value === false ? '0' : '-')).join(''),
    d: summary.durationMs ?? null,
    t: summary.finishedAt ?? null,
    f: fingerprint,
  };
  return toBase64Url(JSON.stringify(payload));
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
  const valid = payload && payload.v === VERSION
    && typeof payload.p === 'string' && payload.p.length > 0 && payload.p.length <= 40
    && [payload.s, payload.m, payload.c, payload.n, payload.j].every(isCount)
    && payload.s <= payload.m && payload.c <= payload.n
    && typeof payload.r === 'string' && payload.r.length === payload.n && /^[01-]*$/.test(payload.r)
    && isOptionalCount(payload.d) && isOptionalCount(payload.t)
    && typeof payload.f === 'string';
  if (!valid) return null;
  return {
    playerId: payload.p,
    fingerprint: payload.f,
    summary: {
      score: payload.s,
      maxScore: payload.m,
      correctCount: payload.c,
      total: payload.n,
      jokersUsed: payload.j,
      perQuestion: [...payload.r].map((char) => (char === '1' ? true : char === '0' ? false : null)),
      durationMs: payload.d,
      finishedAt: payload.t,
    },
  };
}

/** Link, der das Ergebnis beim Öffnen ins Duell übernimmt. */
export function shareUrl(baseUrl, code) {
  return `${baseUrl.split('#')[0]}#/import/${code}`;
}

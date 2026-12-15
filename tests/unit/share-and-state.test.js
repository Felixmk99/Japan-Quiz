import { describe, expect, it } from 'vitest';
import { newProgress, nextQuestion, startQuiz, submitAnswer, summarize } from '../../src/core/game.js';
import { decodeResult, encodeResult, quizFingerprint, shareUrl } from '../../src/core/share.js';
import { createState, importResult, resetPlayer, sanitizeState, updatePlayer } from '../../src/core/state.js';
import { STORAGE_KEY, createStore } from '../../src/core/storage.js';
import { makeQuiz } from './fixtures.js';

const quiz = makeQuiz();

function finished() {
  let progress = startQuiz(newProgress(), quiz, 1000);
  for (const response of [0, [0], 3776, 'ICE']) {
    progress = nextQuestion(submitAnswer(progress, quiz, response).progress, quiz, 61_000);
  }
  return progress;
}

function fakeStorage() {
  const data = {};
  return {
    data,
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => { data[key] = String(value); },
    removeItem: (key) => { delete data[key]; },
  };
}

describe('Ergebnis-Links', () => {
  it('kodiert und dekodiert ein Ergebnis verlustfrei', () => {
    const summary = summarize(finished(), quiz);
    const code = encodeResult('papa', summary, quizFingerprint(quiz));
    expect(code).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(decodeResult(code)).toEqual({ playerId: 'papa', fingerprint: quizFingerprint(quiz), summary });
  });

  it('lehnt kaputte oder manipulierte Codes ab', () => {
    const summary = summarize(finished(), quiz);
    const evil = btoa(JSON.stringify({ v: 1, p: 'papa', s: 999, m: 50, c: 1, n: 4, j: 0, r: '1000', d: null, t: null, f: 'x' }));
    expect(decodeResult('kaputt!!')).toBeNull();
    expect(decodeResult('')).toBeNull();
    expect(decodeResult(evil)).toBeNull();
    expect(decodeResult(encodeResult('papa', { ...summary, perQuestion: [true] }, 'x'))).toBeNull();
  });

  it('baut einen Link auf die Import-Seite', () => {
    expect(shareUrl('https://example.org/Japan-Quiz/#/duell', 'abc')).toBe('https://example.org/Japan-Quiz/#/import/abc');
  });

  it('der Fingerabdruck ändert sich, wenn sich die Fragen ändern', () => {
    const other = makeQuiz({ questions: quiz.questions.slice(1) });
    expect(quizFingerprint(other)).not.toBe(quizFingerprint(quiz));
  });
});

describe('Spielstand', () => {
  const decoded = () => decodeResult(encodeResult('papa', summarize(finished(), quiz), quizFingerprint(quiz)));

  it('übernimmt ein geteiltes Ergebnis', () => {
    const { state, status } = importResult(createState(quiz), quiz, decoded());
    expect(status).toBe('imported');
    expect(state.players.papa).toMatchObject({ status: 'done', imported: true, summary: { score: 30 } });
    expect(importResult(state, quiz, decoded()).status).toBe('unchanged');
  });

  it('überschreibt kein lokal gespieltes Ergebnis', () => {
    const state = updatePlayer(createState(quiz), 'papa', finished());
    expect(importResult(state, quiz, decoded()).status).toBe('own-result');
  });

  it('lehnt Ergebnisse zu anderen Fragen oder Spielern ab', () => {
    expect(importResult(createState(quiz), quiz, { ...decoded(), fingerprint: 'anders' }).status).toBe('mismatch');
    expect(importResult(createState(quiz), quiz, { ...decoded(), playerId: 'oma' }).status).toBe('unknown-player');
  });

  it('setzt einen Spieler zurück', () => {
    const state = resetPlayer(updatePlayer(createState(quiz), 'mama', finished()), 'mama');
    expect(state.players.mama.status).toBe('ready');
  });

  it('repariert kaputte oder veraltete Spielstände', () => {
    expect(sanitizeState(null, quiz)).toEqual(createState(quiz));
    expect(sanitizeState({ players: { mama: { status: 'quatsch' } } }, quiz).players.mama.status).toBe('ready');

    const playing = submitAnswer(startQuiz(newProgress(), quiz, 1), quiz, 0).progress;
    const raw = { players: { mama: { ...playing, answers: { ...playing.answers, 'gibt-es-nicht': { correct: true } } } } };
    const mama = sanitizeState(JSON.parse(JSON.stringify(raw)), quiz).players.mama;
    expect(Object.keys(mama.answers)).toEqual(['q-single']);
    expect(mama.turn).toMatchObject({ questionId: 'q-single', answered: true });

    const beyond = sanitizeState({ players: { mama: { ...playing, index: 99 } } }, quiz).players.mama;
    expect(beyond.status).toBe('done');
  });

  it('speichert und lädt über localStorage', () => {
    const storage = fakeStorage();
    const store = createStore(storage);
    const state = updatePlayer(createState(quiz), 'mama', finished());
    expect(store.save(state)).toBe(true);
    expect(JSON.parse(storage.data[STORAGE_KEY]).players.mama.status).toBe('done');
    expect(createStore(storage).load(quiz)).toEqual(sanitizeState(state, quiz));
    store.clear();
    expect(store.load(quiz)).toEqual(createState(quiz));
  });

  it('übersteht ungültiges JSON und gesperrten Speicher', () => {
    const storage = fakeStorage();
    storage.data[STORAGE_KEY] = '{kaputt';
    expect(createStore(storage).load(quiz)).toEqual(createState(quiz));

    const blocked = { getItem: () => null, setItem: () => { throw new Error('voll'); }, removeItem: () => {} };
    const store = createStore(blocked);
    const state = updatePlayer(createState(quiz), 'mama', finished());
    store.save(state);
    expect(store.load(quiz).players.mama.status).toBe('done');
  });
});

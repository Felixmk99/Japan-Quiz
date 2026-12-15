import { describe, expect, it } from 'vitest';
import { newProgress, nextQuestion, startQuiz, submitAnswer, summarize } from '../../src/core/game.js';
import {
  decodeProgress, decodeReset, decodeResult, encodeProgress, encodeReset, encodeResult, normalizeMark, quizFingerprint, shareUrl,
} from '../../src/core/share.js';
import {
  createState, importResult, resetPlayer, sanitizeProgress, sanitizeState, updatePlayer,
} from '../../src/core/state.js';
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

/** Ein gespeicherter Spielstand, wie er im Browser liegt (zum aktuellen Fragenkatalog). */
const saved = (players) => ({ quiz: quizFingerprint(quiz), players });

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

  it('überträgt Teilpunkte als eigene Markierung', () => {
    const summary = summarize(finished(), quiz);
    expect(summary.perQuestion).toEqual(['correct', 'partial', 'correct', 'wrong']);
    const decoded = decodeResult(encodeResult('papa', summary, quizFingerprint(quiz)));
    expect(decoded.summary).toMatchObject({ perQuestion: summary.perQuestion, partialCount: 1 });
  });

  it('versteht alte Markierungen (true/false)', () => {
    expect([true, false, null, 'partial', 'quatsch'].map(normalizeMark)).toEqual(['correct', 'wrong', null, 'partial', null]);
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

describe('Spielstand für ein anderes Gerät', () => {
  const playing = () => {
    const started = { ...startQuiz(newProgress(), quiz, 1000), updatedAt: 1000, playMs: 0 };
    const answered = submitAnswer(started, quiz, 0).progress;
    return { ...nextQuestion(answered, quiz), updatedAt: 9000, playMs: 8000 };
  };

  it('kommt unverändert an und lässt sich dort weiterspielen', () => {
    const progress = playing();
    const decoded = decodeProgress(encodeProgress('mama', progress, quizFingerprint(quiz)));
    expect(decoded).toMatchObject({ playerId: 'mama', fingerprint: quizFingerprint(quiz) });
    const resumed = sanitizeProgress(decoded.progress, quiz);
    expect(resumed).toEqual({ ...progress, finishedAt: null });
    expect(summarize(resumed, quiz).score).toBe(10);
  });

  it('wird nie mit einem Ergebnis oder einem Zurücksetzen verwechselt', () => {
    const progressCode = encodeProgress('mama', playing(), quizFingerprint(quiz));
    const resultCode = encodeResult('mama', summarize(finished(), quiz), quizFingerprint(quiz));
    expect(decodeResult(progressCode)).toBeNull();
    expect(decodeProgress(resultCode)).toBeNull();
    expect(decodeProgress('kaputt')).toBeNull();
    const reset = encodeReset(1234);
    expect(decodeReset(reset)).toEqual({ resetAt: 1234 });
    expect([decodeResult(reset), decodeProgress(reset), decodeReset(progressCode), decodeReset(resultCode)]).toEqual([null, null, null, null]);
  });

  it('bleibt bei 50 Fragen weit unter der Grenze der Datenbank', () => {
    const big = makeQuiz({
      questions: Array.from({ length: 50 }, (_, index) => ({ id: `frage-${index}`, type: 'text', question: '?', answer: 'Onsen' })),
    });
    let progress = startQuiz(newProgress(), big, 1000);
    for (let index = 0; index < 49; index += 1) {
      progress = nextQuestion(submitAnswer(progress, big, 'Ein ziemlich langer Antwortversuch mit vielen Wörtern').progress, big);
    }
    expect(encodeProgress('mama', progress, quizFingerprint(big)).length).toBeLessThan(19_000);
  });
});

describe('Spielstand', () => {
  const decoded = () => decodeResult(encodeResult('papa', summarize(finished(), quiz), quizFingerprint(quiz)));

  it('übernimmt ein geteiltes Ergebnis', () => {
    const { state, status } = importResult(createState(quiz), quiz, decoded());
    expect(status).toBe('imported');
    expect(state.players.papa).toMatchObject({ status: 'done', imported: true, summary: { score: 35 } });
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
    expect(sanitizeState(saved({ mama: { status: 'quatsch' } }), quiz).players.mama.status).toBe('ready');

    const playing = submitAnswer(startQuiz(newProgress(), quiz, 1), quiz, 0).progress;
    const raw = saved({ mama: { ...playing, answers: { ...playing.answers, 'gibt-es-nicht': { correct: true } } } });
    const mama = sanitizeState(JSON.parse(JSON.stringify(raw)), quiz).players.mama;
    expect(Object.keys(mama.answers)).toEqual(['q-single']);
    expect(mama.turn).toMatchObject({ questionId: 'q-single', answered: true });

    const beyond = sanitizeState(saved({ mama: { ...playing, index: 99 } }), quiz).players.mama;
    expect(beyond.status).toBe('done');
  });

  it('verwirft Spielstände zu anderen Fragen (z. B. noch zu den Beispielfragen)', () => {
    const examples = makeQuiz({ questions: quiz.questions.slice(0, 3) });
    const old = updatePlayer(createState(examples), 'mama', finished());
    const imported = importResult(old, examples, decodeResult(encodeResult('papa', summarize(finished(), quiz), quizFingerprint(examples))));
    expect(imported.state.players.papa.imported).toBe(true);
    const loaded = sanitizeState(JSON.parse(JSON.stringify(imported.state)), quiz);
    expect(loaded).toEqual(createState(quiz));
    // Ganz alte Spielstände ohne Fingerabdruck auch
    expect(sanitizeState({ players: old.players }, quiz)).toEqual(createState(quiz));
  });

  it('merkt sich, welche Siegerehrung schon enthüllt wurde', () => {
    expect(createState(quiz).revealed).toBeNull();
    const state = { ...createState(quiz), revealed: 'mama:5|papa:3' };
    expect(sanitizeState(JSON.parse(JSON.stringify(state)), quiz).revealed).toBe('mama:5|papa:3');
    expect(sanitizeState({ ...state, revealed: 42 }, quiz).revealed).toBeNull();
    expect(updatePlayer(state, 'mama', finished()).revealed).toBe('mama:5|papa:3');
  });

  it('ergänzt bei alten Spielständen die Teilpunkte', () => {
    const legacy = saved({
      mama: { status: 'done', answers: { 'q-single': { response: 0, correct: true } }, jokers: {}, finishedAt: 5 },
      papa: { status: 'done', imported: true, summary: { score: 10, perQuestion: [true, false, null, true] } },
    });
    const state = sanitizeState(legacy, quiz);
    expect(state.players.mama.answers['q-single'].credit).toBe(1);
    expect(state.players.papa.summary).toMatchObject({ perQuestion: ['correct', 'wrong', null, 'correct'], partialCount: 0 });
  });

  it('speichert und lädt über localStorage', () => {
    const storage = fakeStorage();
    const store = createStore(storage);
    const state = updatePlayer(createState(quiz), 'mama', finished());
    expect(store.save(state)).toBe(true);
    expect(JSON.parse(storage.data[STORAGE_KEY]).players.mama.status).toBe('done');
    expect(createStore(storage).load(quiz)).toEqual(sanitizeState(state, quiz));
    expect(store.key).toBe(STORAGE_KEY);
    expect(store.read()).toBe(storage.data[STORAGE_KEY]);
    store.clear();
    expect(store.read()).toBeNull();
    expect(store.load(quiz)).toEqual(createState(quiz));
  });

  it('der Testmodus speichert getrennt von den echten Spielständen', () => {
    const storage = fakeStorage();
    const real = createStore(storage);
    const test = createStore(storage, `${STORAGE_KEY}/test`);
    test.save(updatePlayer(createState(quiz), 'mama', finished()));
    expect(real.load(quiz).players.mama.status).toBe('ready');
    expect(test.load(quiz).players.mama.status).toBe('done');
    test.clear();
    expect(storage.data[`${STORAGE_KEY}/test`]).toBeUndefined();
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

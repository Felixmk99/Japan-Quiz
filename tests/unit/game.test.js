import { describe, expect, it } from 'vitest';
import {
  MAX_THINKING_MS, answerCredit, chapterBreak, compareProgress, currentQuestion, estimatedMinutes, finalSummary, jokerState,
  markFor, maxScore, newProgress, resumeIndex, nextQuestion, optionOrder, stamp, startQuiz, submitAnswer, summarize, useJoker,
} from '../../src/core/game.js';
import { dativePlural, hintFor, katanaCuts, looksLikeYear, numberHintRange } from '../../src/core/jokers.js';
import { makeQuiz } from './fixtures.js';
import realQuiz from '../../src/content/quiz.js';

const quiz = makeQuiz();
const T0 = 1_000_000;

function answer(progress, response) {
  const result = submitAnswer(progress, quiz, response);
  return { ...result, progress: nextQuestion(result.progress, quiz, T0 + 60_000) };
}

function play(responses) {
  let progress = startQuiz(newProgress(), quiz, T0);
  for (const response of responses) progress = answer(progress, response).progress;
  return progress;
}

describe('Spielablauf', () => {
  it('startet bei der ersten Frage', () => {
    const progress = startQuiz(newProgress(), quiz, T0);
    expect(progress.status).toBe('playing');
    expect(currentQuestion(progress, quiz).id).toBe('q-single');
    expect(progress.startedAt).toBe(T0);
  });

  it('wertet aus, zählt Punkte und endet nach der letzten Frage', () => {
    const progress = play([0, [0, 1], '3.800', 'Shinkansen']);
    expect(progress.status).toBe('done');
    const summary = summarize(progress, quiz);
    expect(summary).toMatchObject({
      score: 50, maxScore: 50, correctCount: 4, partialCount: 0, total: 4, jokersUsed: 0, durationMs: 60_000,
    });
    expect(summary.perQuestion).toEqual(['correct', 'correct', 'correct', 'correct']);
  });

  it('gibt für falsche Antworten keine Punkte', () => {
    const summary = summarize(play([1, [2], 100, 'ICE']), quiz);
    expect(summary.score).toBe(0);
    expect(summary.perQuestion).toEqual(['wrong', 'wrong', 'wrong', 'wrong']);
  });

  it('vergibt Teilpunkte bei multiple und verzeiht Tippfehler', () => {
    const progress = play([0, [0], 3776, 'Shinkasen']);
    const summary = summarize(progress, quiz);
    expect(summary).toMatchObject({ score: 45, correctCount: 3, partialCount: 1 });
    expect(summary.perQuestion).toEqual(['correct', 'partial', 'correct', 'correct']);
    expect(progress.answers['q-multi']).toMatchObject({ correct: false, credit: 0.5 });
    expect(progress.answers['q-text']).toMatchObject({ correct: true, typo: true });
  });

  it('meldet das Ergebnis jeder Antwort', () => {
    const progress = startQuiz(newProgress(), quiz, T0);
    expect(submitAnswer(progress, quiz, 0).outcome).toBe('correct');
    const second = answer(progress, 0).progress;
    expect(submitAnswer(second, quiz, [0]).outcome).toBe('partial');
    expect(submitAnswer(second, quiz, [2]).outcome).toBe('wrong');
  });

  it('ein fertiges Ergebnis ändert sich nicht, wenn später die Lösung korrigiert wird', () => {
    const progress = play([0, [0, 1], 3776, 'Shinkansen']);
    const fixed = { ...quiz, questions: quiz.questions.map((q) => (q.id === 'q-single' ? { ...q, answer: 'Pagode' } : q)) };
    expect(summarize(progress, fixed).score).toBe(50);
  });

  it('kommt mit alten Antworten ohne credit zurecht', () => {
    expect(answerCredit({ correct: true })).toBe(1);
    expect(answerCredit({ correct: false })).toBe(0);
    expect(markFor({ correct: false, credit: 0.5 })).toBe('partial');
    expect(markFor(undefined)).toBeNull();
  });

  it('nimmt pro Frage nur eine Antwort an', () => {
    const progress = startQuiz(newProgress(), quiz, T0);
    const first = submitAnswer(progress, quiz, 1).progress;
    const second = submitAnswer(first, quiz, 0);
    expect(second.outcome).toBeNull();
    expect(second.progress.answers['q-single'].correct).toBe(false);
  });

  it('ignoriert unvollständige oder ungültige Antworten', () => {
    const progress = startQuiz(newProgress(), quiz, T0);
    expect(submitAnswer(progress, quiz, undefined).outcome).toBeNull();
    expect(submitAnswer(progress, quiz, 99).outcome).toBeNull();
  });

  it('geht erst nach einer Antwort zur nächsten Frage', () => {
    const progress = startQuiz(newProgress(), quiz, T0);
    expect(nextQuestion(progress, quiz)).toBe(progress);
  });

  it('verwendet Punkte pro Frage, wenn angegeben', () => {
    expect(maxScore(quiz)).toBe(50);
    expect(maxScore({ ...quiz, pointsPerQuestion: 1 })).toBe(23);
  });

  it('finalSummary gibt es erst nach dem Ende', () => {
    expect(finalSummary(newProgress(), quiz)).toBeNull();
    expect(finalSummary(play([0, [0, 1], 3776, 'x']), quiz).score).toBe(40);
    const imported = { status: 'done', imported: true, summary: { score: 7 } };
    expect(finalSummary(imported, quiz).score).toBe(7);
  });
});

describe('Pausen und mehrere Geräte', () => {
  it('zählt nur die Spielzeit, keine Pausen', () => {
    const started = stamp(newProgress(), startQuiz(newProgress(), quiz, T0), T0);
    expect(started).toMatchObject({ updatedAt: T0, playMs: 0 });
    const answered = stamp(started, answer(started, 0).progress, T0 + 30_000);
    expect(answered.playMs).toBe(30_000);
    // Handy zwei Tage weggelegt: zählt höchstens ein paar Minuten …
    const later = stamp(answered, answered, T0 + 2 * 86_400_000);
    expect(later.playMs).toBe(30_000 + MAX_THINKING_MS);
    // … und gar nicht, wenn man nach der Pause wieder einsteigt (since).
    const resumed = stamp(answered, answered, T0 + 2 * 86_400_000 + 20_000, T0 + 2 * 86_400_000);
    expect(resumed.playMs).toBe(50_000);
    expect(summarize(resumed, quiz).durationMs).toBe(50_000);
  });

  it('erkennt, welcher Spielstand weiter ist', () => {
    const started = startQuiz(newProgress(), quiz, T0);
    const answered = submitAnswer(started, quiz, 0).progress;
    const next = nextQuestion(answered, quiz, T0);
    const withJoker = useJoker(next, quiz, 'mama', 'daruma');
    const order = [newProgress(), started, answered, next, withJoker, play([0, [0, 1], 3776, 'Shinkansen'])];
    for (let index = 1; index < order.length; index += 1) {
      expect(compareProgress(order[index], order[index - 1])).toBe(1);
      expect(compareProgress(order[index - 1], order[index])).toBe(-1);
    }
    expect(compareProgress(next, { ...next, updatedAt: 5 })).toBe(0);
  });

  it('schlägt nach jedem Kapitel eine Pause vor, nur nicht nach Ein-Fragen-Kapiteln und am Schluss', () => {
    const small = {
      questions: [{ category: 'Vorwort' }, { category: 'A' }, { category: 'A' }, { category: 'B' }, { category: 'B' }],
    };
    expect(small.questions.map((_, index) => chapterBreak(small, index))).toEqual([
      null, null, { done: 'A', next: 'B' }, null, null,
    ]);
    expect(chapterBreak({ questions: [{}, {}] }, 0)).toBeNull();
    expect(chapterBreak(small, 99)).toBeNull();
  });

  it('pausiert im echten Katalog zwischen allen Kapiteln (außer nach dem Vorwort)', () => {
    const { questions } = realQuiz;
    const breaks = questions.map((_, index) => chapterBreak(realQuiz, index)).filter(Boolean);
    const chapters = [...new Set(questions.map((question) => question.category))];
    // Kapitel stehen am Stück, sonst käme mitten im Kapitel eine Pause.
    expect(chapters.length).toBe(questions.filter((question, index) => question.category !== questions[index - 1]?.category).length);
    expect(breaks.map((pause) => pause.done)).toEqual(chapters.slice(1, -1));
    expect(breaks.map((pause) => pause.next)).toEqual(chapters.slice(2));
    expect(chapterBreak(realQuiz, 0)).toBeNull();
    expect(chapterBreak(realQuiz, questions.length - 1)).toBeNull();
  });

  it('weiß, bei welcher Frage es nach der Pause weitergeht', () => {
    const started = startQuiz(newProgress(), quiz, T0);
    expect(resumeIndex(started, quiz)).toBe(0);
    // Schon beantwortet (Pause nach dem Kapitel): weiter mit der nächsten Frage
    const answered = submitAnswer(started, quiz, 0).progress;
    expect(resumeIndex(answered, quiz)).toBe(1);
    expect(resumeIndex(nextQuestion(answered, quiz), quiz)).toBe(1);
    // Die letzte Frage beantwortet: Es bleibt bei ihr, danach kommt das Ergebnis.
    const last = { ...answered, index: quiz.questions.length - 1 };
    expect(resumeIndex(last, quiz)).toBe(quiz.questions.length - 1);
  });

  it('schätzt die Spieldauer grob ab', () => {
    expect(estimatedMinutes(realQuiz)).toBe(Math.round((realQuiz.questions.length * 1.5) / 10) * 10);
    expect(estimatedMinutes({ questions: [{}, {}] })).toBe(10);
  });
});

describe('Antwortreihenfolge', () => {
  it('ist pro Spieler gemischt, aber stabil', () => {
    const question = quiz.questions[0];
    const order = optionOrder(quiz, 'mama', question);
    expect([...order].sort()).toEqual([0, 1, 2, 3]);
    expect(optionOrder(quiz, 'mama', question)).toEqual(order);
  });

  it('lässt sich abschalten', () => {
    expect(optionOrder({ ...quiz, shuffleOptions: false }, 'mama', quiz.questions[0])).toEqual([0, 1, 2, 3]);
    expect(optionOrder(quiz, 'mama', { ...quiz.questions[0], shuffle: false })).toEqual([0, 1, 2, 3]);
  });
});

describe('Joker', () => {
  it('Katana entfernt zwei von drei falschen Antworten, nie die richtige', () => {
    for (const player of ['mama', 'papa', 'oma', 'opa']) {
      const progress = useJoker(startQuiz(newProgress(), quiz, T0), quiz, player, 'katana');
      expect(progress.turn.eliminated).toHaveLength(2);
      expect(progress.turn.eliminated).not.toContain(0);
    }
  });

  it('Katana ist bei Zahlen- und Textfragen nicht verfügbar', () => {
    let progress = play([0, [0, 1]]);
    expect(currentQuestion(progress, quiz).type).toBe('number');
    expect(jokerState(progress, quiz, 'katana').available).toBe(false);
    expect(useJoker(progress, quiz, 'mama', 'katana')).toBe(progress);
  });

  it('katanaCuts lässt immer mindestens eine falsche Antwort übrig', () => {
    const q = (options, answer) => ({ type: 'single', options, answer });
    expect(katanaCuts(q(['a', 'b'], 'a'))).toBe(0);
    expect(katanaCuts(q(['a', 'b', 'c'], 'a'))).toBe(1);
    expect(katanaCuts(q(['a', 'b', 'c', 'd', 'e', 'f'], 'a'))).toBe(3);
  });

  it('jeder Joker gilt nur einmal pro Quiz', () => {
    let progress = useJoker(startQuiz(newProgress(), quiz, T0), quiz, 'mama', 'katana');
    expect(progress.jokers.katana).toBe('q-single');
    expect(jokerState(progress, quiz, 'katana')).toMatchObject({ available: false, used: true, activeHere: true });
    progress = answer(progress, 0).progress;
    expect(jokerState(progress, quiz, 'katana')).toMatchObject({ available: false, used: true, activeHere: false });
    expect(useJoker(progress, quiz, 'mama', 'katana')).toBe(progress);
  });

  it('Omikuji zeigt den Tipp der Frage oder erzeugt einen', () => {
    expect(hintFor({ ...quiz.questions[0], hint: 'Rot!' })).toBe('Rot!');
    expect(hintFor(quiz.questions[0])).toMatch(/^„(Pagode|Tatami|Shoji)“ ist es jedenfalls nicht\.$/);
    expect(hintFor(quiz.questions[1])).toBe('Genau 2 Antworten sind richtig.');
    expect(hintFor(quiz.questions[3])).toBe('Die Antwort beginnt mit „S“ und hat 10 Buchstaben.');
    expect(hintFor({ ...quiz.questions[3], answer: 'Mount Fuji' }))
      .toBe('Die Antwort beginnt mit „M“ und hat 9 Buchstaben in 2 Wörtern.');
    expect(hintFor(quiz.questions[2])).toMatch(/^Die Antwort liegt zwischen [\d.]+ und [\d.]+ m\.$/);
  });

  it('Omikuji setzt die Einheit nach „zwischen“ richtig in den Dativ', () => {
    expect(['Jahre', 'Japaner', 'Tempel', 'Meter'].map(dativePlural)).toEqual(['Jahren', 'Japanern', 'Tempeln', 'Metern']);
    expect(['Prozent', 'm', 'Mio. Kami', 'Mrd. Masken', 'Quellen', 'Menschen'].map(dativePlural))
      .toEqual(['Prozent', 'm', 'Mio. Kami', 'Mrd. Masken', 'Quellen', 'Menschen']);
    expect(hintFor({ id: 'nudel', type: 'number', answer: 4000, tolerance: 600, unit: 'Jahre' })).toMatch(/ Jahren\.$/);
  });

  it('Omikuji nennt bei single nie eine schon weggeschnittene Antwort', () => {
    const single = quiz.questions[0];
    for (const seed of ['a', 'b', 'c', 'd']) {
      expect(hintFor(single, seed, [1, 2])).toBe('„Shoji“ ist es jedenfalls nicht.');
    }
    expect(hintFor(single, 'a', [1, 2, 3])).toBeNull();
  });

  it('Omikuji ist bei single nicht mehr möglich, wenn nur noch die richtige Antwort übrig ist', () => {
    let progress = useJoker(startQuiz(newProgress(), quiz, T0), quiz, 'mama', 'daruma');
    progress = submitAnswer(progress, quiz, 1).progress;
    progress = { ...progress, turn: { ...progress.turn, eliminated: [1, 2, 3] } };
    expect(jokerState(progress, quiz, 'omikuji').available).toBe(false);
  });

  it('Daruma schenkt auch bei Teilpunkten einen zweiten Versuch', () => {
    let progress = answer(startQuiz(newProgress(), quiz, T0), 0).progress;
    progress = useJoker(progress, quiz, 'mama', 'daruma');
    const first = submitAnswer(progress, quiz, [0]);
    expect(first.outcome).toBe('retry');
    expect(submitAnswer(first.progress, quiz, [0, 1]).outcome).toBe('correct');
  });

  it('beim Daruma zählt der bessere Versuch – der zweite kann nichts verschlechtern', () => {
    let progress = answer(startQuiz(newProgress(), quiz, T0), 0).progress;
    progress = useJoker(progress, quiz, 'mama', 'daruma');
    const first = submitAnswer(progress, quiz, [0]); // halb richtig
    const second = submitAnswer(first.progress, quiz, [2, 3]); // ganz falsch
    expect(second.outcome).toBe('partial');
    expect(second.progress.answers['q-multi']).toMatchObject({ response: [0], credit: 0.5, tries: 2 });
  });

  it('der Zahlenbereich enthält immer die Antwort', () => {
    const cases = [[3776, 50], [47, 0], [1.5, 0], [1_000_000, 0], [0, 0], [3, 0], [0.5, 0], [1868, 0], [2025, 0], [-5, 0]];
    for (const [answer, tolerance] of cases) {
      for (const seed of ['a', 'b', 'c', 'd', 'e', 'f', 'g']) {
        const [low, high] = numberHintRange({ answer, tolerance }, seed, 2026);
        expect(low).toBeLessThanOrEqual(answer);
        expect(high).toBeGreaterThanOrEqual(answer);
        if (answer >= 0) expect(low).toBeGreaterThanOrEqual(0);
        expect(low).toBeLessThan(high);
      }
    }
  });

  it('Jahreszahlen: etwa 60 Jahre Spielraum, nie in der Zukunft', () => {
    for (const seed of ['a', 'b', 'c', 'd', 'e', 'f', 'g']) {
      const [low, high] = numberHintRange({ answer: 1868 }, seed, 2026);
      expect(low % 10).toBe(0);
      expect(high - low).toBeGreaterThanOrEqual(60);
      expect(high - low).toBeLessThanOrEqual(70);
      expect(numberHintRange({ answer: 2020 }, seed, 2026)[1]).toBeLessThanOrEqual(2026);
    }
    expect(looksLikeYear({ answer: 1868 }, 2026)).toBe(true);
    expect(looksLikeYear({ answer: 1603, unit: 'n. Chr.' }, 2026)).toBe(true);
    expect(looksLikeYear({ answer: 1600, unit: 'Jahr' }, 2026)).toBe(true);
    expect(looksLikeYear({ answer: 2000, unit: 'Jahre' }, 2026)).toBe(false);
    expect(looksLikeYear({ answer: 1600, unit: 'Tempel' }, 2026)).toBe(false);
    expect(looksLikeYear({ answer: 3776, unit: 'm' }, 2026)).toBe(false);
    expect(looksLikeYear({ answer: 2100 }, 2026)).toBe(false);
  });

  it('kleine Zahlen bekommen einen passenden Bereich', () => {
    for (const seed of ['a', 'b', 'c', 'd', 'e']) {
      const [low, high] = numberHintRange({ answer: 3 }, seed);
      expect(Number.isInteger(low) && Number.isInteger(high)).toBe(true);
      expect(high - low).toBeLessThanOrEqual(5);
      const [smallLow, smallHigh] = numberHintRange({ answer: 0.5, unit: '%' }, seed);
      expect(smallHigh - smallLow).toBeLessThan(1);
    }
    expect(numberHintRange({ answer: 47 }, 'mama:praefekturen:omikuji')).toEqual([35, 55]);
  });

  it('Daruma schenkt nach einer falschen Antwort einen zweiten Versuch', () => {
    let progress = useJoker(startQuiz(newProgress(), quiz, T0), quiz, 'mama', 'daruma');
    const first = submitAnswer(progress, quiz, 2);
    expect(first.outcome).toBe('retry');
    expect(first.progress.turn.eliminated).toContain(2);
    expect(submitAnswer(first.progress, quiz, 2).outcome).toBeNull();
    const second = submitAnswer(first.progress, quiz, 0);
    expect(second.outcome).toBe('correct');
    expect(second.progress.answers['q-single']).toMatchObject({ correct: true, tries: 2, jokers: ['daruma'] });
  });

  it('Daruma verrät bei Zahlen, ob man zu hoch oder zu niedrig lag', () => {
    let progress = play([0, [0, 1]]);
    progress = useJoker(progress, quiz, 'mama', 'daruma');
    const result = submitAnswer(progress, quiz, '5000');
    expect(result.outcome).toBe('retry');
    expect(result.progress.turn.retry).toEqual({ response: 5000, direction: 'high' });
    expect(submitAnswer(result.progress, quiz, '10').outcome).toBe('wrong');
  });

  it('Daruma verfällt auch bei richtiger Antwort im ersten Versuch', () => {
    let progress = useJoker(startQuiz(newProgress(), quiz, T0), quiz, 'mama', 'daruma');
    const result = submitAnswer(progress, quiz, 0);
    expect(result.outcome).toBe('correct');
    expect(result.progress.answers['q-single'].tries).toBe(1);
    expect(summarize(nextQuestion(result.progress, quiz), quiz).jokersUsed).toBe(1);
  });

  it('nach dem Antworten sind keine Joker mehr einsetzbar', () => {
    const progress = submitAnswer(startQuiz(newProgress(), quiz, T0), quiz, 0).progress;
    expect(jokerState(progress, quiz, 'daruma').available).toBe(false);
  });

  it('abgeschaltete Joker sind nicht verfügbar', () => {
    const limited = { ...quiz, jokers: ['daruma'] };
    const progress = startQuiz(newProgress(), limited, T0);
    expect(jokerState(progress, limited, 'katana').available).toBe(false);
    expect(jokerState(progress, limited, 'daruma').available).toBe(true);
  });
});

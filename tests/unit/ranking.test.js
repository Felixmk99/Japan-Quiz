import { describe, expect, it } from 'vitest';
import { decideDuel, duelStats, percent, rankFor, revealKey } from '../../src/core/ranking.js';

const entry = (id, score, jokersUsed = 0) => ({ id, name: id, summary: { score, jokersUsed, maxScore: 100 } });

describe('rankFor', () => {
  it.each([
    [100, 'Großmeister'],
    [99, 'Shogun'],
    [85, 'Shogun'],
    [70, 'Samurai'],
    [50, 'Ronin'],
    [30, 'Teehaus-Lehrling'],
    [0, 'Tourist mit Selfie-Stick'],
  ])('%s %% → %s', (score, title) => {
    expect(rankFor(score, 100).title).toBe(title);
  });

  it('kommt mit 0 möglichen Punkten zurecht', () => {
    expect(rankFor(0, 0).title).toBe('Tourist mit Selfie-Stick');
    expect(percent(0, 0)).toBe(0);
    expect(percent(2, 3)).toBe(67);
  });
});

describe('decideDuel', () => {
  it('wartet, bis beide fertig sind', () => {
    const result = decideDuel([entry('mama', 50), { id: 'papa', name: 'Papa', summary: null }]);
    expect(result.finished).toBe(false);
    expect(result.waitingFor.map((e) => e.id)).toEqual(['papa']);
  });

  it('mehr Punkte gewinnen', () => {
    const result = decideDuel([entry('mama', 50), entry('papa', 70)]);
    expect(result).toMatchObject({ finished: true, tie: false, decidedBy: 'points', margin: 20 });
    expect(result.winner.id).toBe('papa');
    expect(result.runnerUp.id).toBe('mama');
  });

  it('bei Punktgleichstand gewinnt, wer weniger Joker brauchte', () => {
    const result = decideDuel([entry('mama', 60, 1), entry('papa', 60, 3)]);
    expect(result.winner.id).toBe('mama');
    expect(result.decidedBy).toBe('jokers');
  });

  it('erkennt ein echtes Unentschieden', () => {
    expect(decideDuel([entry('mama', 60, 2), entry('papa', 60, 2)])).toMatchObject({ finished: true, tie: true });
  });
});

describe('revealKey', () => {
  const done = (id, score, finishedAt) => ({ id, summary: { score, jokersUsed: 1, finishedAt } });

  it('gibt es erst, wenn beide fertig sind', () => {
    expect(revealKey([done('mama', 5, 1), { id: 'papa', summary: null }])).toBeNull();
    expect(revealKey([done('mama', 5, 1), done('papa', 3, 2)])).toEqual(expect.any(String));
  });

  it('ändert sich, wenn jemand neu spielt – auch mit gleicher Punktzahl', () => {
    const before = revealKey([done('mama', 5, 1), done('papa', 3, 2)]);
    expect(revealKey([done('mama', 5, 1), done('papa', 3, 2)])).toBe(before);
    expect(revealKey([done('mama', 5, 1), done('papa', 3, 9)])).not.toBe(before);
    expect(revealKey([done('mama', 6, 1), done('papa', 3, 2)])).not.toBe(before);
  });
});

describe('duelStats', () => {
  const quiz = {
    questions: [
      { category: 'Essen' }, { category: 'Essen' }, { category: 'Geschichte' },
      { category: 'Geschichte' }, { category: 'Natur' }, {},
    ],
  };
  const player = (id, perQuestion) => ({ id, name: id, summary: { perQuestion } });

  it('zählt, wer was wusste (nur voll richtig zählt)', () => {
    const stats = duelStats(quiz, [
      player('mama', ['correct', 'correct', 'wrong', 'partial', 'correct', null]),
      player('papa', ['correct', 'wrong', 'correct', 'correct', 'wrong', null]),
    ]);
    expect(stats.together).toMatchObject({ both: 1, only: [2, 2], none: 1, noneQuestions: [5] });
    expect(stats.total).toBe(6);
    const sum = stats.together.both + stats.together.only[0] + stats.together.only[1] + stats.together.none;
    expect(sum).toBe(quiz.questions.length);
  });

  it('wertet die Themen aus und findet das Spezialgebiet', () => {
    const stats = duelStats(quiz, [
      player('mama', ['correct', 'correct', 'wrong', 'partial', 'correct', null]),
      player('papa', ['correct', 'wrong', 'correct', 'correct', 'wrong', null]),
    ]);
    expect(stats.categories).toEqual([
      { name: 'Essen', total: 2, correct: [2, 1] },
      { name: 'Geschichte', total: 2, correct: [0, 2] },
      { name: 'Natur', total: 1, correct: [1, 0] },
    ]);
    // Natur hätte 100 % Vorsprung, hat aber nur eine Frage: Das wäre Glück, kein Spezialgebiet.
    // Also bleibt für Mama Essen (50 % Vorsprung).
    expect(stats.specialty).toEqual(['Essen', 'Geschichte']);
  });

  it('kein Spezialgebiet ohne Vorsprung oder mit nur einem Thema', () => {
    const same = ['correct', 'wrong', 'correct', 'wrong', 'correct', 'wrong'];
    expect(duelStats(quiz, [player('mama', same), player('papa', same)]).specialty).toEqual([null, null]);
    const single = { questions: [{ category: 'Essen' }, { category: 'Essen' }] };
    const stats = duelStats(single, [player('mama', ['correct', 'correct']), player('papa', ['wrong', 'wrong'])]);
    expect(stats.specialty).toEqual([null, null]);
    expect(stats.together.only).toEqual([2, 0]);
  });
});

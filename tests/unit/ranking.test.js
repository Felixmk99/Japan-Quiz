import { describe, expect, it } from 'vitest';
import { decideDuel, percent, rankFor } from '../../src/core/ranking.js';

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

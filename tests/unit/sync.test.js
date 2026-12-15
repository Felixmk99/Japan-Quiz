import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import quiz from '../../src/content/quiz.js';
import { maxScore } from '../../src/core/game.js';
import { encodeResult, quizFingerprint } from '../../src/core/share.js';
import { AREAS, ROOT, createSync } from '../../src/core/sync.js';

const DB_URL = 'https://quiz-default-rtdb.europe-west1.firebasedatabase.app';

/** Merkt sich alle Anfragen und antwortet mit `reply`. */
function fakeFetch(reply = null, status = 200) {
  const calls = [];
  const fetch = async (address, options = {}) => {
    calls.push({ address, method: options.method ?? 'GET', body: options.body, cache: options.cache });
    return { ok: status < 400, status, json: async () => reply };
  };
  return { fetch, calls };
}

describe('Abgleich mit Firebase', () => {
  it('liest alle Ergebnis-Codes und ignoriert Unbrauchbares', async () => {
    const { fetch, calls } = fakeFetch({ mama: 'abc', papa: 42 });
    const sync = createSync({ url: `${DB_URL}/`, fetch });
    expect(await sync.pull()).toEqual({ mama: 'abc' });
    expect(calls).toEqual([{ address: `${DB_URL}/japanQuiz/duell.json`, method: 'GET', body: undefined, cache: 'no-store' }]);
  });

  it('kommt mit einer leeren Datenbank klar', async () => {
    expect(await createSync({ url: DB_URL, fetch: fakeFetch(null).fetch }).pull()).toEqual({});
  });

  it('legt Ergebnisse pro Spieler ab und löscht sie wieder – der Testmodus in einem eigenen Bereich', async () => {
    const { fetch, calls } = fakeFetch();
    const sync = createSync({ url: DB_URL, area: 'test', fetch });
    await sync.push('mama', 'code-123');
    await sync.remove(['mama', 'papa']);
    expect(calls.map(({ address, method, body }) => [method, address.replace(DB_URL, ''), body])).toEqual([
      ['PUT', '/japanQuiz/test/mama.json', '"code-123"'],
      ['DELETE', '/japanQuiz/test/mama.json', undefined],
      ['DELETE', '/japanQuiz/test/papa.json', undefined],
    ]);
  });

  it('meldet Fehler der Datenbank (z. B. falsche Regeln)', async () => {
    const sync = createSync({ url: DB_URL, fetch: fakeFetch({ error: 'Permission denied' }, 401).fetch });
    await expect(sync.pull()).rejects.toThrow(/401/);
  });
});

// Die Regeln müssen in der Firebase-Konsole eingefügt werden – dieser Test passt auf,
// dass sie zum Quiz passen (z. B. wenn die Spieler umbenannt werden).
describe('Firebase-Regeln (firebase.rules.json)', () => {
  const rules = JSON.parse(readFileSync(new URL('../../firebase.rules.json', import.meta.url), 'utf8'));
  const area = rules.rules[ROOT].$bereich;
  const player = area.$spieler;

  it('erlauben genau die Bereiche, die das Quiz benutzt', () => {
    for (const name of Object.values(AREAS)) {
      expect(area['.read']).toContain(`$bereich === '${name}'`);
      expect(player['.write']).toContain(`$bereich === '${name}'`);
    }
    expect(rules.rules['.read']).toBeUndefined(); // der Rest der Datenbank bleibt zu
    expect(rules.rules['.write']).toBeUndefined();
  });

  it('kennen alle Spieler aus quiz.js', () => {
    for (const { id } of quiz.players) expect(player['.write']).toContain(`$spieler === '${id}'`);
  });

  it('lassen nur Text zu – und ein Ergebnis-Code passt locker hinein', () => {
    expect(player['.validate']).toContain('newData.isString()');
    const limit = Number(player['.validate'].match(/length < (\d+)/)[1]);
    const total = quiz.questions.length;
    const longest = encodeResult(quiz.players[0].id, {
      score: maxScore(quiz), maxScore: maxScore(quiz), correctCount: total, total, jokersUsed: 3,
      perQuestion: quiz.questions.map(() => 'partial'), durationMs: 10 ** 10, finishedAt: Date.now(),
    }, quizFingerprint(quiz));
    expect(longest.length).toBeLessThan(limit / 10);
  });
});

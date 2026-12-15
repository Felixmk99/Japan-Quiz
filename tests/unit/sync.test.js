import { describe, expect, it } from 'vitest';
import { createSync } from '../../src/core/sync.js';

const URL = 'https://quiz-default-rtdb.europe-west1.firebasedatabase.app';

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
    const sync = createSync({ url: `${URL}/`, fetch });
    expect(await sync.pull()).toEqual({ mama: 'abc' });
    expect(calls).toEqual([{ address: `${URL}/japanQuiz/duell.json`, method: 'GET', body: undefined, cache: 'no-store' }]);
  });

  it('kommt mit einer leeren Datenbank klar', async () => {
    expect(await createSync({ url: URL, fetch: fakeFetch(null).fetch }).pull()).toEqual({});
  });

  it('legt Ergebnisse pro Spieler ab und löscht sie wieder – der Testmodus in einem eigenen Bereich', async () => {
    const { fetch, calls } = fakeFetch();
    const sync = createSync({ url: URL, area: 'test', fetch });
    await sync.push('mama', 'code-123');
    await sync.remove(['mama', 'papa']);
    expect(calls.map(({ address, method, body }) => [method, address.replace(URL, ''), body])).toEqual([
      ['PUT', '/japanQuiz/test/mama.json', '"code-123"'],
      ['DELETE', '/japanQuiz/test/mama.json', undefined],
      ['DELETE', '/japanQuiz/test/papa.json', undefined],
    ]);
  });

  it('meldet Fehler der Datenbank (z. B. falsche Regeln)', async () => {
    const sync = createSync({ url: URL, fetch: fakeFetch({ error: 'Permission denied' }, 401).fetch });
    await expect(sync.pull()).rejects.toThrow(/401/);
  });
});

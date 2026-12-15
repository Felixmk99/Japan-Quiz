// Jeder Test bekommt statt der echten Firebase-Datenbank eine eigene, leere
// Attrappe. So schreiben die Tests nie in die echte Datenbank – auch dann nicht,
// wenn in quiz.js schon die echte Adresse steht.
import { test as base, expect } from '@playwright/test';

export { expect };

export const FAKE_DB = 'https://quiz-test.firebasedatabase.app';

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, PUT, DELETE, OPTIONS',
  'access-control-allow-headers': 'content-type',
};

export class FakeFirebase {
  /** { duell: { mama: '…' }, test: { … } } */
  data = {};
  /** true = kein Internet: alle Anfragen schlagen fehl. */
  offline = false;
  /** true = die Datenbank verweigert alles (z. B. weil die Regeln fehlen). */
  denied = false;
  /** Alle Anfragen als 'GET duell', 'PUT duell/mama' usw. */
  requests = [];

  /** Hängt die Attrappe an ein Browserfenster (Kontext = ein Handy). */
  async attach(context) {
    await context.route('**/src/content/quiz.js', async (route) => {
      const response = await route.fetch();
      const body = await response.text();
      const pattern = /onlineDuel:\s*(null|'[^']*'|"[^"]*")/;
      if (!pattern.test(body)) throw new Error('onlineDuel fehlt in quiz.js');
      await route.fulfill({ response, body: body.replace(pattern, `onlineDuel: '${FAKE_DB}'`) });
    });
    await context.route(`${FAKE_DB}/**`, (route) => this.handle(route));
  }

  async handle(route) {
    const request = route.request();
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
    if (this.offline) return route.abort('internetdisconnected');
    const [, area, player] = new URL(request.url()).pathname.replace(/\.json$/, '').split('/').filter(Boolean);
    this.requests.push(`${request.method()} ${[area, player].filter(Boolean).join('/')}`);
    if (this.denied) {
      return route.fulfill({ status: 401, headers: CORS, contentType: 'application/json', body: '{"error":"Permission denied"}' });
    }
    const bucket = (this.data[area] ??= {});
    let body = null;
    if (request.method() === 'GET') {
      body = player ? bucket[player] ?? null : (Object.keys(bucket).length ? bucket : null);
    } else if (request.method() === 'PUT') {
      body = JSON.parse(request.postData());
      bucket[player] = body;
    } else if (request.method() === 'DELETE') {
      delete bucket[player];
    }
    return route.fulfill({ status: 200, headers: { ...CORS, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  }
}

export const test = base.extend({
  // eslint-disable-next-line no-empty-pattern
  firebase: async ({}, use) => {
    await use(new FakeFirebase());
  },
  context: async ({ context, firebase }, use) => {
    await firebase.attach(context);
    await use(context);
  },
});

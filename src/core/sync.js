// Automatische Siegerehrung über mehrere Handys: Jedes fertige Ergebnis landet –
// als derselbe Code wie im Ergebnis-Link – in einer kleinen Firebase Realtime
// Database. Jedes Handy schaut dort nach und übernimmt das Ergebnis des anderen.
// Es wird die REST-Schnittstelle benutzt, also kein Firebase-Paket nötig.

export const ROOT = 'japanQuiz';
/** Bereiche in der Datenbank: echte Spielstände und Testmodus (siehe firebase.rules.json). */
export const AREAS = { real: 'duell', test: 'test' };
const TIMEOUT_MS = 8000;

/**
 * url:  Adresse der Datenbank, z. B. https://japan-quiz-default-rtdb.europe-west1.firebasedatabase.app
 * area: 'duell' für die echten Spielstände, 'test' für den Testmodus.
 */
export function createSync({ url, area = AREAS.real, fetch = globalThis.fetch?.bind(globalThis) }) {
  const base = `${String(url).replace(/\/+$/, '')}/${ROOT}/${area}`;
  const at = (playerId) => `${base}/${encodeURIComponent(playerId)}.json`;

  async function request(address, options = {}) {
    const signal = typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(TIMEOUT_MS) : undefined;
    const response = await fetch(address, { cache: 'no-store', signal, ...options });
    if (!response.ok) throw new Error(`Firebase antwortet mit ${response.status}`);
    return response;
  }

  return {
    area,
    /** Alle hinterlegten Ergebnis-Codes: { mama: '…', papa: '…' } (fehlende fehlen). */
    async pull() {
      const data = await (await request(`${base}.json`)).json();
      if (!data || typeof data !== 'object') return {};
      return Object.fromEntries(Object.entries(data).filter(([, code]) => typeof code === 'string'));
    },
    async push(playerId, code) {
      await request(at(playerId), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(code),
      });
    },
    async remove(playerIds) {
      await Promise.all(playerIds.map((playerId) => request(at(playerId), { method: 'DELETE' })));
    },
  };
}

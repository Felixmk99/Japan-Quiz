// Prüft die echte Firebase-Datenbank: Sind die Regeln aus firebase.rules.json
// richtig eingetragen? Start: `npm run check:firebase`
// Benutzt nur den Bereich des Testmodus und stellt ihn hinterher wieder her.
import quiz from '../src/content/quiz.js';
import { AREAS, ROOT } from '../src/core/sync.js';

const base = quiz.onlineDuel?.replace(/\/+$/, '');
if (!base) {
  console.log('In src/content/quiz.js ist bei onlineDuel noch keine Datenbank eingetragen.');
  process.exit(1);
}

const player = quiz.players[0].id;
const area = (name) => `${base}/${ROOT}/${name}`;
const testPlayer = `${area(AREAS.test)}/${player}.json`;

async function call(address, method = 'GET', body) {
  const response = await fetch(address, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  return { status: response.status, data };
}

let failures = 0;
async function expectStatus(label, request, status, check = () => true) {
  const result = await request;
  const ok = result.status === status && check(result.data);
  if (!ok) failures += 1;
  console.log(`${ok ? '✓' : '✗'} ${label}${ok ? '' : ` – erwartet ${status}, bekommen ${result.status} ${JSON.stringify(result.data)}`}`);
  return result;
}

console.log(`Prüfe ${base}\n`);
const before = await expectStatus('Testbereich lesen', call(`${area(AREAS.test)}.json`), 200);
const previous = before.data?.[player] ?? null;
const probe = `probe-${Date.now()}`;
await expectStatus(`Ergebnis für „${player}“ speichern`, call(testPlayer, 'PUT', probe), 200);
await expectStatus('… und wieder lesen', call(testPlayer), 200, (data) => data === probe);
await expectStatus('Bereich der echten Spielstände lesen', call(`${area(AREAS.real)}.json`), 200);
await expectStatus('Unbekannter Spieler wird abgewiesen', call(`${area(AREAS.test)}/fremder.json`, 'PUT', 'x'), 401);
await expectStatus('Unbekannter Bereich wird abgewiesen', call(`${area('anderes')}/${player}.json`, 'PUT', 'x'), 401);
await expectStatus('Nur Text ist erlaubt', call(testPlayer, 'PUT', 42), 401);
await expectStatus('Der Rest der Datenbank bleibt zu', call(`${base}/.json`), 401);
await expectStatus('Aufräumen', previous === null ? call(testPlayer, 'DELETE') : call(testPlayer, 'PUT', previous), 200);

if (before.status === 401) {
  console.log('\nAlles abgewiesen: Sind die Regeln aus firebase.rules.json in der Firebase-Konsole eingefügt und veröffentlicht?');
}
console.log(failures ? `\n${failures} Prüfung(en) fehlgeschlagen.` : '\nAlles in Ordnung – die automatische Siegerehrung kann loslegen.');
process.exit(failures ? 1 : 0);

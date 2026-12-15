// Prüft die echte Firebase-Datenbank.
//
//   npm run check:firebase              Sind die Regeln aus firebase.rules.json richtig eingetragen?
//                                       (Benutzt nur den Bereich des Testmodus und stellt ihn wieder her.)
//   npm run check:firebase -- --duell   Was liegt im Bereich der echten Spielstände?
//   npm run check:firebase -- --leeren  Diesen Bereich leeren, z. B. vor der Übergabe nach eigenen Proben.
//                                       Sonst sähe ein Handy von Mama oder Papa beim ersten Öffnen
//                                       schon ein „fertiges“ Ergebnis.
import quiz from '../src/content/quiz.js';
import {
  decodeProgress, decodeReset, decodeResult, encodeReset, quizFingerprint,
} from '../src/core/share.js';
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

const names = Object.fromEntries(quiz.players.map((entry) => [entry.id, entry.name]));

/** Zeigt, was im Bereich der echten Spielstände liegt. */
async function showDuel() {
  const { status, data } = await call(`${area(AREAS.real)}.json`);
  if (status !== 200) {
    console.log(`Lesen ging nicht (${status}). Sind die Regeln veröffentlicht?`);
    return false;
  }
  const entries = Object.entries(data ?? {});
  if (entries.every(([, code]) => typeof code === 'string' && decodeReset(code))) {
    console.log('Der Bereich der echten Spielstände ist leer. Mama und Papa starten bei null.');
    return true;
  }
  const fingerprint = quizFingerprint(quiz);
  const fits = (decoded) => (decoded.fingerprint === fingerprint ? 'passt zu den aktuellen Fragen' : 'gehört zu anderen Fragen (wird ignoriert)');
  const when = (time) => (time ? new Date(time).toLocaleString('de-DE') : 'unbekannt');
  for (const [id, code] of entries) {
    const decoded = typeof code === 'string' ? decodeResult(code) : null;
    const playing = !decoded && typeof code === 'string' ? decodeProgress(code) : null;
    const reset = typeof code === 'string' ? decodeReset(code) : null;
    if (reset) {
      console.log(`• ${names[id] ?? id}: zurückgesetzt am ${when(reset.resetAt)}, startet bei null`);
    } else if (decoded) {
      const { summary } = decoded;
      console.log(`• ${names[id] ?? id}: ${summary.score} von ${summary.maxScore} Punkten, fertig am ${when(summary.finishedAt)}, ${fits(decoded)}`);
    } else if (playing) {
      const answered = Object.keys(playing.progress.answers ?? {}).length;
      console.log(`• ${names[id] ?? id}: spielt gerade (${answered} Fragen beantwortet), zuletzt am ${when(playing.progress.updatedAt)}, ${fits(playing)}`);
    } else {
      console.log(`• ${names[id] ?? id}: unlesbarer Eintrag`);
    }
  }
  return true;
}

if (process.argv.includes('--duell') || process.argv.includes('--leeren')) {
  console.log(`Datenbank: ${base}\n`);
  if (process.argv.includes('--leeren')) {
    // Ein Merkzettel statt Löschen: So verwerfen auch Geräte, auf denen schon gespielt wurde, ihren Stand.
    const reset = encodeReset(Date.now());
    const results = await Promise.all(quiz.players.map((entry) => call(`${area(AREAS.real)}/${entry.id}.json`, 'PUT', reset)));
    const failed = results.filter((result) => result.status !== 200).length;
    console.log(failed ? `Zurücksetzen ging nicht (${failed} Fehler).\n` : 'Zurückgesetzt, auch für Geräte, auf denen schon gespielt wurde.\n');
  }
  process.exit((await showDuel()) ? 0 : 1);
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
console.log(failures ? `\n${failures} Prüfung(en) fehlgeschlagen.` : '\nAlles in Ordnung, die automatische Siegerehrung kann loslegen.');
console.log('Was im Bereich der echten Spielstände liegt, zeigt: npm run check:firebase -- --duell');
process.exit(failures ? 1 : 0);

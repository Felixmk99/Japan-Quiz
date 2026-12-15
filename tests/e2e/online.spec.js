// Automatische Siegerehrung über mehrere Handys (Firebase). Statt der echten
// Datenbank läuft jeder Test gegen eine Attrappe (siehe fixtures.js), in die man
// auch „Ergebnisse von anderen Handys“ direkt hineinlegen kann.
import { expect, test } from './fixtures.js';
import {
  answer, mama, ownCode, papa, playQuiz, quiz, resultCode, reveal, startQuiz,
} from './helpers.js';

test.skip(({ isMobile }) => isMobile, 'Der Abgleich ist unabhängig vom Gerät – einmal am Computer reicht.');

/** Wie wenn man zur Seite zurückkehrt: Sie schaut sofort online nach. */
async function syncNow(page) {
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
}

const savedPlayer = (page, player) => page.evaluate((id) => JSON.parse(localStorage.getItem('japan-quiz/v1')).players[id], player.id);

test('zwei Handys mit Internet: Die Siegerehrung kommt von selbst', async ({ page, browser, firebase }) => {
  // Handy 1: Mama spielt (alles richtig) – ihr Ergebnis landet online.
  await playQuiz(page, mama, () => true);
  await expect(page.getByTestId('result-next')).toContainText('egal auf welchem Handy');
  await expect.poll(() => firebase.data.duell?.[mama.id]).toBeTruthy();

  // Handy 2: Papa öffnet die Seite und sieht schon, dass Mama fertig ist.
  const phone2 = await browser.newContext({ baseURL: page.url().split('#')[0] });
  await firebase.attach(phone2);
  const papaPhone = await phone2.newPage();
  await papaPhone.goto('./');
  await expect(papaPhone.locator('.toast')).toContainText(`Das Ergebnis von ${mama.name} ist angekommen`);
  await playQuiz(papaPhone, papa, () => false);
  await papaPhone.getByTestId('to-duel').click();
  await reveal(papaPhone);
  await expect(papaPhone.getByTestId('winner')).toHaveText(`${mama.name} gewinnt das Duell!`);
  await phone2.close();

  // Handy 1 schaut regelmäßig nach – und springt von selbst zur Siegerehrung.
  await expect(page.locator('.toast')).toContainText(`${papa.name} ist fertig. Zeit für die Siegerehrung!`, { timeout: 15_000 });
  await expect(page).toHaveURL(/#\/duell$/);
  await reveal(page);
  await expect(page.getByTestId('winner')).toHaveText(`${mama.name} gewinnt das Duell!`);

  // Zurücksetzen löscht auch online, sonst käme das alte Ergebnis zurück.
  await page.goto('#/verwalten');
  await page.getByTestId('reset-all').click();
  await page.getByTestId('reset-confirm').click();
  await expect.poll(() => Object.keys(firebase.data.duell)).toEqual([]);
});

test('ohne Internet beendet: wird nachgeladen – aber nie über ein neueres Ergebnis von einem anderen Gerät geschrieben', async ({ page, firebase }) => {
  firebase.offline = true;
  await playQuiz(page, mama, () => true);
  const mine = await ownCode(page);
  expect(firebase.data.duell).toBeUndefined();

  // Wieder Netz: Das Ergebnis wird nachgeladen.
  firebase.offline = false;
  await syncNow(page);
  await expect.poll(() => firebase.data.duell?.[mama.id]).toBe(mine);

  // Ein anderes Gerät legt (warum auch immer) ein anderes Mama-Ergebnis ab, und Papa wird fertig.
  const foreign = resultCode(mama, { correct: () => false });
  firebase.data.duell[mama.id] = foreign;
  firebase.data.duell[papa.id] = resultCode(papa, { correct: () => false });
  await syncNow(page);
  await expect(page).toHaveURL(/#\/duell$/);
  await reveal(page);
  await expect(page.getByTestId('winner')).toHaveText(`${mama.name} gewinnt das Duell!`);
  // Mamas eigenes Ergebnis bleibt hier, das fremde bleibt online – kein gegenseitiges Überschreiben.
  expect(firebase.data.duell[mama.id]).toBe(foreign);
  expect(firebase.requests.filter((request) => request === `PUT duell/${mama.id}`)).toHaveLength(1);
});

test('ohne Internet zurückgesetzt und neu gespielt: Das neue Ergebnis ersetzt das alte online', async ({ page, firebase }) => {
  const yesterday = resultCode(mama, { correct: () => false, finishedAt: Date.now() - 86_400_000 });
  firebase.data.duell = { [mama.id]: yesterday };
  firebase.offline = true;
  await playQuiz(page, mama, () => true);
  const mine = await ownCode(page);

  firebase.offline = false;
  await syncNow(page);
  await expect.poll(() => firebase.data.duell[mama.id]).toBe(mine);
  // Beim nächsten Abgleich bleibt es dabei, kein Hin und Her.
  await syncNow(page);
  await page.waitForTimeout(300);
  expect(firebase.requests.filter((request) => request === `PUT duell/${mama.id}`)).toHaveLength(1);
});

test('wer gerade spielt, wird nicht überschrieben', async ({ page, firebase }) => {
  await startQuiz(page, mama);
  await answer(page, quiz.questions[0], true);
  await page.getByTestId('next').click();

  firebase.data.duell = {
    [mama.id]: resultCode(mama, { correct: () => false }),
    [papa.id]: resultCode(papa),
  };
  await page.reload();
  await expect.poll(async () => (await savedPlayer(page, papa)).status).toBe('done');
  // Papa ist angekommen, Mama spielt ungestört an Frage 2 weiter.
  await expect(page.getByTestId('question')).toHaveText(quiz.questions[1].question);
  expect(await savedPlayer(page, mama)).toMatchObject({ status: 'playing', index: 1 });
  await page.goto('#/');
  await expect(page.getByTestId(`player-${mama.id}`)).toContainText('Weiterspielen');
});

test('Ergebnisse zu alten Fragen werden ignoriert – und beim Beenden ersetzt', async ({ page, firebase }) => {
  const old = { fingerprint: 'alte-fragen' };
  firebase.data.duell = { [mama.id]: resultCode(mama, old), [papa.id]: resultCode(papa, old) };
  const pulled = page.waitForResponse((response) => response.url().endsWith('/japanQuiz/duell.json'));
  await page.goto('./');
  await pulled;
  await expect(page.getByTestId(`player-${papa.id}`)).toContainText('Quiz starten');
  await expect(page.locator('.toast')).toHaveCount(0);

  await playQuiz(page, mama, () => true);
  await expect.poll(async () => firebase.data.duell[mama.id] === await ownCode(page)).toBe(true);
  await expect(page.getByTestId('result-next')).toContainText(`Jetzt fehlt nur noch ${papa.name}`);
});

test('der Testmodus hat online einen eigenen Bereich', async ({ page, firebase }) => {
  await playQuiz(page, mama, () => true, './?test');
  await expect.poll(() => firebase.data.test?.[mama.id]).toBeTruthy();
  expect(firebase.data.duell).toBeUndefined();
});

test('verweigert die Datenbank den Zugriff (z. B. fehlende Regeln), läuft das Quiz trotzdem', async ({ page, firebase }) => {
  firebase.denied = true;
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await playQuiz(page, mama, () => true);
  await expect.poll(() => firebase.requests).toContain(`PUT duell/${mama.id}`);
  // Dann bleibt eben der Link – ohne Fehlermeldung oder Absturz.
  await expect(page.getByTestId('share-url')).toHaveValue(/#\/import\//);
  await page.goto('#/duell');
  await expect(page.getByTestId('duel-waiting')).toContainText(`wartet noch auf ${papa.name}`);
  expect(errors).toEqual([]);
});

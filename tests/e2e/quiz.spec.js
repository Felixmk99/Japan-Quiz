import { expect, test } from './fixtures.js';
import { NAMAHAGE } from '../../src/content/culture.js';
import { describeCorrectAnswer } from '../../src/core/answers.js';
import { countdown, parseLocalDate } from '../../src/core/countdown.js';
import { chapterBreak, enabledJokers, maxScore, questionPoints } from '../../src/core/game.js';
import { katanaCuts } from '../../src/core/jokers.js';
import { NOTES, stationFor } from '../../src/content/tokaido.js';
import {
  answer, enterResponse, mama, needsQuestions, papa, playQuiz, quiz, resultCode, reveal, rightResponse, startQuiz, wrongResponse,
} from './helpers.js';

test.beforeEach(async ({ page }) => {
  await page.goto('./');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('Startseite zeigt Titel, beide Spieler und das Duell', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(quiz.title);
  for (const player of quiz.players) {
    await expect(page.getByTestId(`player-${player.id}`)).toContainText(player.name);
    await expect(page.getByTestId(`player-${player.id}`)).toContainText('Quiz starten');
  }
  await page.getByTestId('duel-teaser').click();
  await expect(page.getByTestId('duel-waiting')).toContainText('Noch hat niemand gespielt');
});

test('Links zeigen eine Vorschau, und es gibt ein Symbol für den Home-Bildschirm', async ({ page, request }) => {
  const image = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(image).toMatch(/^https:\/\/.+\/assets\/og\.jpg$/);
  expect((await request.get('./assets/og.jpg')).ok()).toBe(true);
  const icon = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href');
  expect((await request.get(`./${icon}`)).ok()).toBe(true);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', quiz.title);
});

test('die Weihnachtskarte zeigt Welle, Namen, Lesepensum und einen QR-Code', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./karte.html');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  await expect(page.locator('.karte .wave-hero')).toBeVisible();
  await expect(page.locator('.karte__duell')).toContainText(`${mama.name} gegen ${papa.name}`);
  const cd = countdown(parseLocalDate(quiz.giftDate), { departureDate: quiz.departureDate, giftDate: quiz.giftDate, pages: quiz.book.pages });
  await expect(page.locator('[data-quiz="reading"]')).toContainText(`nur ${cd.pagesPerDay} Seite`);
  expect(await page.locator('.karte__qr img').evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
  // Im Druck passt alles auf die Karte, ohne in den Rand unten (Rahmen, Unterschrift) zu rutschen.
  await page.emulateMedia({ media: 'print' });
  const overflow = await page.locator('.karte').evaluate((card) => card.scrollHeight - card.clientHeight);
  expect(overflow, 'Inhalt der Karte ist zu hoch').toBeLessThanOrEqual(0);

  // Groß auf der ganzen A4-Seite: dieselbe Karte, gleichmäßig auf 130 % vergrößert, ohne Schnittmarken
  await page.emulateMedia({ media: 'screen' });
  await page.goto('./karte.html?a4');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  await expect(page.locator('.karte-hinweis .nur-a4')).toBeVisible();
  await expect(page.locator('.karte-hinweis .nur-a5')).toBeHidden();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.karte-marke').first()).toBeHidden();
  const big = await page.evaluate(() => {
    const mm = (px) => px * 25.4 / 96;
    const card = document.querySelector('.karte');
    const box = card.getBoundingClientRect();
    const qr = document.querySelector('.karte__qr img').getBoundingClientRect();
    return { width: mm(box.width), height: mm(box.height), qr: mm(qr.width), overflow: card.scrollHeight - card.clientHeight };
  });
  expect(big.width).toBeCloseTo(148 * 1.3, 0);
  expect(big.height).toBeCloseTo(210 * 1.3, 0);
  expect(big.qr).toBeCloseTo(40 * 1.3, 0);
  expect(big.overflow, 'Inhalt der A4-Karte ist zu hoch').toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('an Heiligabend wünscht der Namahage frohe Weihnachten, um Mitternacht ohne Neuladen', async ({ page }) => {
  const gift = parseLocalDate(quiz.giftDate);
  test.skip(!gift || !parseLocalDate(quiz.departureDate), 'Kein Bescherungs- oder Abflugdatum eingetragen');
  // Fünf Sekunden vor Mitternacht am Abend vor der Bescherung
  await page.clock.install({ time: new Date(gift.getTime() - 5000) });
  await page.goto('./');
  await expect(page.getByTestId('namahage-line')).toContainText('Weihnachtsbaum');
  await expect(page.getByTestId('pages-per-day')).toContainText(`Ab dem ${gift.getDate()}.${gift.getMonth() + 1}.:`);
  await page.clock.runFor(10_000);
  await expect(page.getByTestId('namahage-line')).toContainText('Merii Kurisumasu');
  await expect(page.getByTestId('pages-per-day')).toContainText('Ab heute:');
});

test('Countdown bis zum Abflug: Uhr läuft, Torii zeigen die Lesezeit, der Namahage grummelt', async ({ page }) => {
  const departure = parseLocalDate(quiz.departureDate);
  test.skip(!departure, 'Kein Abflugdatum eingetragen');
  // Die Uhr im Browser auf 36 Stunden und 30 Sekunden vor dem Abflug stellen.
  const start = new Date(departure.getTime() - 36 * 3600_000 - 30_000);
  await page.clock.install({ time: start });
  await page.goto('./');
  const paused = new Date(start.getTime() + 10_000);
  await page.clock.pauseAt(paused);
  await page.clock.runFor(1000);

  // Oben ein kleiner Hinweis, die große Uhr mit dem Namahage weiter unten
  await expect(page.getByTestId('hero-countdown')).toContainText('Noch 1 Tag bis zum Abflug');
  const unit = (name) => page.getByTestId('clock').locator(`[data-unit="${name}"]`);
  await expect(unit('days')).toHaveText('1');
  await expect(unit('hours')).toHaveText('12');
  await expect(unit('minutes')).toHaveText('00');
  const seconds = await unit('seconds').textContent();
  await page.clock.runFor(5000);
  await expect(unit('seconds')).not.toHaveText(seconds);

  const cd = countdown(paused, { ...quiz, pages: quiz.book.pages });
  if (cd.progress !== null) {
    await expect(page.locator('.torii-path__gate.is-lit')).toHaveCount(Math.round(cd.progress * 12));
  }
  await expect(page.getByTestId('namahage-line')).toContainText(NAMAHAGE.call.romaji);
  await page.getByTestId('namahage').click();
  await expect(page.getByTestId('namahage-line')).toContainText(NAMAHAGE.grumbles[0]);
  await page.getByTestId('namahage').click();
  await expect(page.getByTestId('namahage-line')).toContainText(NAMAHAGE.grumbles[1]);
});

test('Japan zum Aufwärmen: Orakel ziehen und Häppchen weiterblättern', async ({ page }) => {
  await page.getByTestId('omikuji-draw').click();
  await expect(page.getByTestId('fortune')).toBeVisible();
  const title = page.getByTestId('fact').locator('h3');
  const first = await title.textContent();
  await page.getByTestId('fact-next').click();
  await expect(title).not.toHaveText(first);
});

test('das Quiz startet erst nach dem Ehrenwort', async ({ page }) => {
  await page.goto(`#/spieler/${mama.id}`);
  await expect(page.getByTestId('start')).toBeDisabled();
  await page.getByTestId('pledge').check();
  await expect(page.getByTestId('start')).toBeEnabled();
});

test('Testmodus: eigene Spielstände und Lösungen auf Knopfdruck', async ({ page }) => {
  await startQuiz(page, mama);
  await answer(page, quiz.questions[0], true);

  // Der Testmodus versteckt sich als kleiner Link ganz unten.
  await page.goto('./');
  await page.getByTestId('footer-test').click();
  await expect(page.getByTestId('test-banner')).toBeVisible();
  await expect(page.getByTestId('footer-test')).toHaveCount(0);
  await startQuiz(page, papa, './?test');
  await expect(page.getByTestId('solution')).toHaveCount(0);
  await page.getByTestId('toggle-solutions').click();
  await expect(page.getByTestId('solution')).toContainText(describeCorrectAnswer(quiz.questions[0]));

  await page.goto('./?test#/');
  await expect(page.getByTestId(`player-${mama.id}`)).toContainText('Quiz starten');
  await page.getByRole('link', { name: 'Testmodus beenden' }).click();
  await expect(page.getByTestId('test-banner')).toHaveCount(0);
  await expect(page.getByTestId(`player-${mama.id}`)).toContainText('Weiterspielen');
  await expect(page.getByTestId(`player-${papa.id}`)).toContainText('Quiz starten');
});

test('kompletter Durchlauf: Mama alles richtig, Papa alles falsch – Mama gewinnt', async ({ page }) => {
  await playQuiz(page, mama, () => true);
  await expect(page.getByTestId('final-score')).toContainText(String(maxScore(quiz)));
  await expect(page.getByTestId('rank')).toContainText('Großmeister');

  await page.goto('./');
  await expect(page.getByTestId(`player-${mama.id}`)).toContainText('Fertig · Punkte bleiben geheim');

  await playQuiz(page, papa, () => false);
  await expect(page.getByTestId('final-score')).toContainText('0');
  await page.getByTestId('to-duel').click();
  await reveal(page);

  await expect(page.getByTestId('winner')).toHaveText(`${mama.name} gewinnt das Duell!`);
  await expect(page.getByTestId('prize-winner')).toContainText('Maneki-neko');
  await expect(page.getByTestId('prize-runner-up')).toContainText(`Trostpreis für ${papa.name}`);

  await page.getByTestId('review').locator('summary').click();
  await expect(page.getByTestId('review').locator('.review__item')).toHaveCount(quiz.questions.length);
});

test('Punkte bleiben geheim, bis beide fertig sind: Jeder sieht nur seine eigenen', async ({ page }) => {
  const mamaPoints = String(maxScore(quiz));
  await playQuiz(page, mama, () => true);
  // Gleich nach dem Spiel sieht Mama ihre Punkte (und ist in Kyoto angekommen) …
  await expect(page.getByTestId('final-score')).toContainText(mamaPoints);
  await expect(page.getByTestId('arrival')).toContainText('Angekommen in Kyoto!');

  // … danach verrät nichts mehr ihre Punkte: Startseite, Duell, Ergebnis über die Karte.
  await page.goto('#/');
  await expect(page.getByTestId(`player-${mama.id}`)).toContainText('Fertig · Punkte bleiben geheim');
  await expect(page.getByTestId('duel-teaser')).toContainText(`${mama.name} hat vorgelegt! Die Punkte bleiben geheim`);
  await expect(page.getByTestId('duel-teaser')).not.toContainText(mamaPoints);
  await page.getByTestId(`player-${mama.id}`).click();
  await expect(page).toHaveURL(new RegExp(`#/ergebnis/${mama.id}$`));
  await expect(page.getByTestId('secret-result')).toBeVisible();
  await expect(page.getByTestId('arrival')).toBeVisible();
  await expect(page.getByTestId('final-score')).not.toContainText(mamaPoints);
  await expect(page.getByTestId('share-url')).toHaveCount(0);
  await page.getByTestId('show-result').click();
  await expect(page.getByTestId('final-score')).toContainText(mamaPoints);
  await page.goto('#/duell');
  await expect(page.getByTestId(`banner-${mama.id}`)).toContainText('Punkte bleiben geheim');
  await expect(page.getByTestId(`banner-${mama.id}`)).not.toContainText(mamaPoints);

  // Papa sieht nach seinem Spiel nur seine eigenen Punkte, wer gewonnen hat, verrät erst die Siegerehrung.
  const papaKnows = (index) => index % 2 === 0;
  const papaPoints = quiz.questions.reduce((sum, question, index) => sum + (papaKnows(index) ? questionPoints(quiz, question) : 0), 0);
  await playQuiz(page, papa, papaKnows);
  await expect(page.getByTestId('final-score')).toContainText(String(papaPoints));
  await page.getByTestId('to-duel').click();
  await expect(page.getByTestId(`banner-${mama.id}`)).not.toContainText(mamaPoints);
  await reveal(page);
  await expect(page.getByTestId(`banner-${mama.id}`)).toContainText(`${mamaPoints} Punkte`);
  await page.goto('#/');
  await expect(page.getByTestId(`player-${mama.id}`)).toContainText(`Fertig · ${mamaPoints} Punkte`);
});

/** Ergebnis-Link öffnen und warten, bis er übernommen ist (danach geht es zum Duell). */
async function openLink(page, code) {
  await page.goto(`#/import/${code}`);
  await expect(page).toHaveURL(/#\/duell$/);
}

test('Siegerehrung: erst verdeckt, dann mit Trommelwirbel enthüllt, mit Statistik und Urkunde', async ({ page }) => {
  needsQuestions(3); // sonst wissen Mama und Papa dasselbe: Gleichstand
  // Beide Ergebnisse kommen per Link, wie von zwei Handys. Mama weiß alles, was Papa weiß, und mehr.
  const papaKnows = (index) => index % 3 === 0;
  const mamaKnows = (index) => papaKnows(index) || index % 2 === 0;
  await openLink(page, resultCode(mama, { correct: mamaKnows }));
  await openLink(page, resultCode(papa, { correct: papaKnows }));
  await expect(page.locator('.toast')).toContainText('Zeit für die Siegerehrung');

  // Noch nichts verraten: keine Punkte auf der Startseite, im Duell nur Fragezeichen, keine Urkunde.
  await page.goto('#/');
  for (const player of quiz.players) {
    await expect(page.getByTestId(`player-${player.id}`)).toContainText('Die Siegerehrung wartet');
    await expect(page.getByTestId(`player-${player.id}`)).not.toContainText('Punkte');
  }
  await expect(page.getByTestId('duel-teaser')).toContainText('Wer hat gewonnen?');
  await page.goto('#/urkunde');
  await expect(page).toHaveURL(/#\/duell$/);
  await expect(page.getByTestId(`banner-${mama.id}`)).toContainText('?');
  await expect(page.getByTestId('winner')).toHaveCount(0);

  // Trommelwirbel …
  await page.getByTestId('reveal').click();
  await expect(page.getByTestId('reveal')).toBeDisabled();
  await expect(page.locator('.duel--drumming')).toHaveCount(1);
  await expect(page.getByTestId('winner')).toHaveText(`${mama.name} gewinnt das Duell!`, { timeout: 10_000 });

  // Wer wusste was?
  const indices = quiz.questions.map((_, index) => index);
  const both = indices.filter(papaKnows).length;
  const onlyMama = indices.filter((index) => mamaKnows(index) && !papaKnows(index)).length;
  await expect(page.getByTestId('know-both').locator('strong')).toHaveText(String(both));
  await expect(page.getByTestId('know-a')).toContainText(`nur ${mama.name}`);
  await expect(page.getByTestId('know-a').locator('strong')).toHaveText(String(onlyMama));
  await expect(page.getByTestId('know-b').locator('strong')).toHaveText('0');
  await expect(page.getByTestId('know-none').locator('strong')).toHaveText(String(indices.length - both - onlyMama));

  // Einmal enthüllt, bleibt es enthüllt.
  await page.reload();
  await expect(page.getByTestId('winner')).toBeVisible();
  await expect(page.getByTestId('reveal')).toHaveCount(0);

  await page.getByTestId('to-certificate').click();
  await expect(page).toHaveURL(/#\/urkunde$/);
  await expect(page.getByTestId('certificate-name')).toHaveText(mama.name);
  await expect(page.getByTestId('certificate')).toContainText(`das Duell gegen ${papa.name} gewonnen`);
  await expect(page.getByTestId('print')).toBeVisible();

  await page.goto('#/');
  await expect(page.getByTestId(`player-${mama.id}`)).toContainText('Punkte');
});

test('mit „Bewegung reduzieren“ kommt die Siegerehrung sofort, auch bei Unentschieden', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openLink(page, resultCode(mama));
  await openLink(page, resultCode(papa));
  await page.getByTestId('reveal').click();
  await expect(page.getByTestId('winner')).toHaveText('Unentschieden!', { timeout: 1000 });
  await expect(page.getByTestId('prize-tie')).toContainText('Papierkraniche');
  await expect(page.getByTestId('know-team')).toContainText('wirklich alles');
  await page.getByTestId('to-certificate').click();
  await expect(page.getByTestId('certificate-name')).toHaveText(`${mama.name} und ${papa.name}`);
});

test('zwei offene Tabs auf einem Gerät überschreiben sich nicht gegenseitig', async ({ page, context }) => {
  // Passiert schnell, wenn man den Link aus WhatsApp zweimal öffnet.
  const other = await context.newPage();
  await other.goto('./');
  await expect(other.getByTestId(`player-${mama.id}`)).toContainText('Quiz starten');

  await playQuiz(page, mama, () => true);

  // Zurück im anderen Tab, ohne Neuladen: Er kennt Mamas Ergebnis, und Papas Spiel löscht es nicht.
  await other.bringToFront();
  await expect(other.getByTestId(`player-${mama.id}`)).toContainText('Fertig · Punkte bleiben geheim');
  await other.getByTestId(`player-${papa.id}`).click();
  await other.getByTestId('pledge').check();
  await other.getByTestId('start').click();
  await answer(other, quiz.questions[0], false);

  await page.goto('./');
  await page.reload();
  await expect(page.getByTestId(`player-${mama.id}`)).toContainText('Fertig · Punkte bleiben geheim');
  await expect(page.getByTestId(`player-${papa.id}`)).toContainText('Weiterspielen');
});

test('bei Zahlenfragen erklärt ein Hinweis, warum der Knopf nicht geht', async ({ page }) => {
  const index = quiz.questions.findIndex((question) => question.type === 'number');
  test.skip(index < 0, 'Keine Zahlenfrage im Katalog');
  await startQuiz(page, mama);
  for (const question of quiz.questions.slice(0, index)) {
    await answer(page, question, true);
    await page.getByTestId('next').click();
  }
  const help = page.getByTestId('number-help');
  await expect(help).toBeHidden();
  await page.locator('#answer-input').fill('zwölf');
  await expect(help).toBeVisible();
  await expect(page.getByTestId('submit')).toBeDisabled();
  await page.locator('#answer-input').fill('ca. 12');
  await expect(help).toBeHidden();
  await expect(page.getByTestId('submit')).toBeEnabled();
});

test('Punkte und Fortschritt bleiben nach dem Neuladen erhalten', async ({ page }) => {
  needsQuestions(2);
  await startQuiz(page, mama);
  await answer(page, quiz.questions[0], true);
  await page.reload();
  await expect(page.getByTestId('feedback')).toBeVisible();
  await page.getByTestId('next').click();
  await expect(page.getByTestId('score')).toContainText(String(questionPoints(quiz, quiz.questions[0])));

  await page.goto('./');
  await expect(page.getByTestId(`player-${mama.id}`)).toContainText('Weiterspielen');
  await page.getByTestId(`player-${mama.id}`).click();
  await page.getByTestId('continue').click();
  await expect(page.getByTestId('question')).toHaveText(quiz.questions[1].question);
});

test('nach jedem Kapitel kommt ein Pausenhinweis, und die Startansicht verrät keine Punkte', async ({ page }) => {
  const first = quiz.questions.findIndex((_, index) => chapterBreak(quiz, index));
  test.skip(first < 0, 'Katalog ohne Kapitelwechsel');
  await startQuiz(page, mama);
  for (let index = 0; index < first; index += 1) {
    await answer(page, quiz.questions[index], true);
    await expect(page.getByTestId('chapter-break')).toHaveCount(0);
    await page.getByTestId('next').click();
  }
  await answer(page, quiz.questions[first], true);
  const pause = page.getByTestId('chapter-break');
  await expect(pause).toContainText(`„${quiz.questions[first].category}“ ist geschafft`);
  await expect(pause).toContainText(quiz.questions[first + 1].category);
  await expect(pause).toContainText(`Rast im Gasthaus von ${stationFor(quiz, first).name}`);

  // Pause machen und wiederkommen: Es geht mit dem neuen Kapitel weiter, Punkte stehen nirgends.
  await page.getByTestId('pause').click();
  await expect(page.getByTestId(`player-${mama.id}`)).toContainText(`Pausiert bei Frage ${first + 2} von`);
  await page.getByTestId(`player-${mama.id}`).click();
  const lead = page.getByTestId('intro-lead');
  await expect(lead).toContainText(`Frage ${first + 2} von ${quiz.questions.length}`);
  await expect(lead).toContainText(quiz.questions[first + 1].category);
  await expect(lead).not.toContainText('Punkt');
  await expect(page.locator('.rules')).toContainText('nach jedem Kapitel sagt dir das Quiz Bescheid');
  await page.getByTestId('continue').click();
  await expect(page.getByTestId('question')).toHaveText(quiz.questions[first + 1].question);
  await expect(page.getByTestId('feedback')).toHaveCount(0);
});

test('auf dem Tokaido wandert das Wappen mit jeder Frage eine Station weiter, bis nach Kyoto', async ({ page }) => {
  await page.goto(`#/spieler/${mama.id}`);
  await expect(page.getByTestId('intro-road')).toContainText('Stationen des');
  await startQuiz(page, mama);
  const road = page.getByTestId('road');
  await expect(road.locator('.road__walker .crest')).toBeVisible();
  await expect(page.locator('.quiz-bar__player .crest')).toHaveCount(0);
  await expect(page.getByTestId('station')).toContainText(`Station 1 von 53 · ${stationFor(quiz, 0).name}`);
  await expect(road).not.toHaveClass(/is-walking/);

  // Nach „Nächste Frage“ geht es eine Station weiter, mit grünem Abschnitt für die richtige Antwort.
  await answer(page, quiz.questions[0], true);
  await page.getByTestId('next').click();
  await expect(page.getByTestId('station')).toContainText(stationFor(quiz, 1).name);
  await expect(road).toHaveClass(/is-walking/);
  await expect(road.locator('.road__step.is-correct')).toHaveCount(1);

  // Wer zu einer Station mit Gruß kommt (Hakone), liest ihn unter dem Weg.
  const greeted = quiz.questions.findIndex((_, index) => stationFor(quiz, index).note);
  if (greeted > 0) {
    for (let index = 1; index < greeted; index += 1) {
      await answer(page, quiz.questions[index], index % 2 === 0);
      await page.getByTestId('next').click();
    }
    const station = stationFor(quiz, greeted);
    await expect(page.getByTestId('station')).toContainText(`${station.name} ${NOTES[station.name]}`);
    await expect(road.locator('.road__step')).toHaveCount(greeted);
    await expect(road.locator('.road__step.is-wrong')).toHaveCount(Math.floor((greeted - 1) / 2));
  }
});

test('jede Frage lässt sich nur einmal beantworten', async ({ page }) => {
  await startQuiz(page, mama);
  await answer(page, quiz.questions[0], false);
  await expect(page.locator('input[name="choice"], #answer-input').first()).toBeDisabled();
  await expect(page.getByTestId('submit')).toHaveCount(0);
});

/** Spielt bis zur ersten Frage, die passt, und gibt deren Index zurück. */
async function advanceTo(page, predicate) {
  const target = quiz.questions.findIndex(predicate);
  test.skip(target < 0, 'Keine passende Frage im Katalog');
  await startQuiz(page, mama);
  for (let index = 0; index < target; index += 1) {
    await answer(page, quiz.questions[index], true);
    await page.getByTestId('next').click();
  }
  return target;
}

async function useJoker(page, id) {
  await page.getByTestId(`joker-${id}`).click();
  await page.getByTestId('joker-confirm-yes').click();
  await expect(page.getByTestId(`joker-${id}`)).toContainText('verbraucht');
}

test('Joker Katana streicht falsche Antworten', async ({ page }) => {
  const index = await advanceTo(page, (question) => katanaCuts(question) > 0);
  const question = quiz.questions[index];
  await useJoker(page, 'katana');
  await expect(page.locator('label.option.is-eliminated')).toHaveCount(katanaCuts(question));
  await expect(page.locator('label.option.is-eliminated', { hasText: [].concat(question.answer)[0] })).toHaveCount(0);
});

test('Joker Omikuji zeigt einen Tipp', async ({ page }) => {
  await advanceTo(page, (question) => question.hint || question.type !== 'single');
  await useJoker(page, 'omikuji');
  await expect(page.getByTestId('hint')).toContainText('Das Orakel sagt');
});

test('Joker Daruma schenkt nach einer falschen Antwort einen zweiten Versuch', async ({ page }) => {
  const question = quiz.questions[0];
  await startQuiz(page, mama);
  await useJoker(page, 'daruma');
  await expect(page.getByTestId('daruma-armed')).toBeVisible();
  await enterResponse(page, question, wrongResponse(question));
  await page.getByTestId('submit').click();
  await expect(page.getByTestId('retry')).toBeVisible();
  await expect(page.getByTestId('feedback')).toHaveCount(0);
  if (question.type === 'multiple') {
    for (const text of wrongResponse(question)) await page.locator('label.option', { hasText: text }).click();
  }
  await enterResponse(page, question, rightResponse(question));
  await page.getByTestId('submit').click();
  await expect(page.getByTestId('feedback')).toHaveClass(/feedback--correct/);
});

test('Joker werden nur nach Bestätigung eingesetzt', async ({ page }) => {
  await startQuiz(page, mama);
  await page.getByTestId('joker-daruma').click();
  await expect(page.getByTestId('joker-confirm')).toBeVisible();
  await page.getByRole('button', { name: 'Abbrechen' }).click();
  await expect(page.getByTestId('joker-confirm')).toHaveCount(0);
  await expect(page.getByTestId('joker-daruma')).toBeEnabled();
});

test('Ergebnis per Link teilen und auf einem anderen Gerät übernehmen', async ({ page, browser, firebase }) => {
  firebase.offline = true; // ohne Internet-Abgleich bleibt der Link
  await playQuiz(page, papa, (index) => index % 2 === 0);
  const score = await page.getByTestId('final-score').locator('.score-stamp__value').textContent();
  const link = await page.getByTestId('share-url').inputValue();
  expect(link).toContain('#/import/');
  const whatsapp = await page.getByTestId('share-whatsapp').getAttribute('href');
  expect(decodeURIComponent(whatsapp)).toContain(link);

  const otherDevice = await browser.newContext();
  await firebase.attach(otherDevice);
  const other = await otherDevice.newPage();
  await other.goto(link);
  await expect(other.locator('.toast')).toContainText(`Das Ergebnis von ${papa.name} ist angekommen`);
  // Die Punkte bleiben geheim, bis auch Mama fertig ist.
  await expect(other.getByTestId(`banner-${papa.id}`)).toContainText('Punkte bleiben geheim');
  await expect(other.getByTestId(`banner-${papa.id}`)).not.toContainText(`${score} Punkte`);
  await expect(other.getByTestId(`banner-${mama.id}`)).toContainText('Hat noch nicht gespielt');
  await otherDevice.close();
});

test('zwei Handys ohne Internet: Wer den Link des anderen öffnet, bekommt die Siegerehrung', async ({ page, browser, firebase }) => {
  firebase.offline = true;
  // Handy 1: Mama spielt (alles richtig) und weiß noch nichts von Papa.
  await playQuiz(page, mama, () => true);
  await expect(page.getByTestId('result-next')).toContainText(`Jetzt fehlt nur noch ${papa.name}`);
  const mamaLink = await page.getByTestId('share-url').inputValue();

  // Handy 2: Papa spielt zur selben Zeit (alles falsch).
  const phone2 = await browser.newContext({ baseURL: page.url().split('#')[0] });
  await firebase.attach(phone2);
  const papaPhone = await phone2.newPage();
  await playQuiz(papaPhone, papa, () => false);
  await expect(papaPhone.getByTestId('result-next')).toContainText(`Jetzt fehlt nur noch ${mama.name}`);

  // Papa öffnet Mamas Link → Siegerehrung auf Handy 2 und Bitte, das eigene Ergebnis zurückzuschicken.
  await papaPhone.goto(mamaLink);
  await expect(papaPhone.locator('.toast')).toContainText('Zeit für die Siegerehrung');
  await reveal(papaPhone);
  await expect(papaPhone.getByTestId('winner')).toHaveText(`${mama.name} gewinnt das Duell!`);
  await expect(papaPhone.getByTestId('prize-runner-up')).toContainText(`Trostpreis für ${papa.name}`);
  await expect(papaPhone.getByTestId('share-intro')).toContainText(`${mama.name} hat das Ergebnis schon geschickt`);
  const papaLink = await papaPhone.getByTestId('share-url').inputValue();
  await phone2.close();

  // Mama öffnet Papas Link → Siegerehrung auch auf Handy 1.
  await page.goto(papaLink);
  await reveal(page);
  await expect(page.getByTestId('winner')).toHaveText(`${mama.name} gewinnt das Duell!`);
  await expect(page.getByTestId('prize-winner')).toContainText('Maneki-neko');
});

test('ein Spielstand zu anderen Fragen (z. B. den Beispielfragen) wird verworfen', async ({ page }) => {
  await page.evaluate(([mamaId, papaId]) => {
    const done = { status: 'done', index: 3, answers: {}, jokers: {}, turn: null, startedAt: 1, finishedAt: 2 };
    const imported = { status: 'done', imported: true, summary: { score: 30, maxScore: 30, correctCount: 3, partialCount: 0, total: 3, jokersUsed: 0, perQuestion: ['correct', 'correct', 'correct'], durationMs: null, finishedAt: 2 } };
    localStorage.setItem('japan-quiz/v1', JSON.stringify({ quiz: 'alte-fragen', players: { [mamaId]: done, [papaId]: imported } }));
  }, [mama.id, papa.id]);
  await page.reload();
  for (const player of quiz.players) {
    await expect(page.getByTestId(`player-${player.id}`)).toContainText('Quiz starten');
  }
  await page.goto('#/duell');
  await expect(page.getByTestId('duel-waiting')).toContainText('Noch hat niemand gespielt');
});

test('ein kaputter Link wird freundlich abgelehnt', async ({ page }) => {
  await page.goto('#/import/kaputt');
  await expect(page.locator('.toast')).toContainText('ungültig');
  await expect(page).toHaveURL(/#\/duell$/);
});

test('Spielstände lassen sich zurücksetzen', async ({ page }) => {
  await startQuiz(page, mama);
  await answer(page, quiz.questions[0], true);
  // Klein verlinkt ganz unten auf der Seite
  await page.goto('./');
  await page.getByTestId('footer-manage').click();
  await expect(page).toHaveURL(/#\/verwalten$/);
  await page.getByTestId(`reset-${mama.id}`).click();
  await page.getByTestId('reset-confirm').click();
  await page.goto('./');
  await expect(page.getByTestId(`player-${mama.id}`)).toContainText('Quiz starten');
});

test('Tastatur: Antwort mit Zifferntaste wählen, mit Enter einloggen und weiter', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Nur am Computer relevant');
  const index = await advanceTo(page, (question) => question.type === 'single');
  await page.keyboard.press('1');
  await expect(page.locator('input[name="choice"]:checked')).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('feedback')).toBeVisible();
  await page.keyboard.press('Enter');
  if (index + 1 < quiz.questions.length) {
    await expect(page.getByTestId('question')).toHaveText(quiz.questions[index + 1].question);
  } else {
    await expect(page).toHaveURL(new RegExp(`#/ergebnis/${mama.id}$`));
  }
});

test('Am Computer stehen Joker und Knopf neben der Frage, ohne Scrollen', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Nur am Computer relevant');
  await page.setViewportSize({ width: 1440, height: 800 });
  await startQuiz(page, mama);
  const first = quiz.questions[0];

  const card = await page.locator('.question').boundingBox();
  const side = await page.locator('.quiz__side').boundingBox();
  expect(side.x).toBeGreaterThanOrEqual(card.x + card.width);
  expect(Math.abs(side.y - card.y)).toBeLessThan(40);
  await expect(page.getByTestId('submit')).toBeInViewport();
  for (const id of enabledJokers(quiz)) await expect(page.getByTestId(`joker-${id}`)).toBeInViewport();

  // Kurze Antworten im 2 × 2-Raster, alle ohne Scrollen sichtbar
  if (first.type === 'single' || first.type === 'multiple') {
    await expect(page.getByTestId('option').last()).toBeInViewport();
    const short = first.options.length % 2 === 0 && first.options.every((option) => option.length <= 30);
    const columns = await page.getByTestId('option').evaluateAll((options) => new Set(options.map((option) => Math.round(option.getBoundingClientRect().x))).size);
    expect(columns).toBe(short ? 2 : 1);
  }

  // Nach dem Antworten steht „Nächste Frage“ in der Seitenleiste, die beim Scrollen stehen bleibt
  await answer(page, first, false);
  await page.mouse.wheel(0, 2000);
  await expect(page.getByTestId('next')).toBeInViewport();
  expect(await page.locator('.action-bar').evaluate((bar) => getComputedStyle(bar).position)).toBe('static');

  // Auf dem Tablet hochkant bleibt alles wie auf dem Handy: Leiste fest unten
  await page.setViewportSize({ width: 820, height: 1180 });
  expect(await page.locator('.action-bar').evaluate((bar) => getComputedStyle(bar).position)).toBe('fixed');
});

test('auf dem Handy gibt es keine seitliche Scrollleiste', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const screens = ['./', `#/spieler/${mama.id}`, '#/duell', '#/verwalten'];
  for (const screen of screens) {
    await page.goto(screen);
    await expect(page.locator('h1')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), screen).toBeLessThanOrEqual(0);
  }
  await page.getByRole('link', { name: 'Zur Startseite' }).click();
  await startQuiz(page, mama);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

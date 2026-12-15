import { expect, test } from '@playwright/test';
import { maxScore, questionPoints } from '../../src/core/game.js';
import { katanaCuts } from '../../src/core/jokers.js';
import { answer, enterResponse, mama, papa, playQuiz, quiz, rightResponse, startQuiz, wrongResponse } from './helpers.js';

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

test('kompletter Durchlauf: Mama alles richtig, Papa alles falsch – Mama gewinnt', async ({ page }) => {
  await playQuiz(page, mama, () => true);
  await expect(page.getByTestId('final-score')).toContainText(String(maxScore(quiz)));
  await expect(page.getByTestId('rank')).toContainText('Großmeister');

  await page.goto('./');
  await expect(page.getByTestId(`player-${mama.id}`)).toContainText(`Fertig · ${maxScore(quiz)} Punkte`);

  await playQuiz(page, papa, () => false);
  await expect(page.getByTestId('final-score')).toContainText('0');
  await page.getByTestId('to-duel').click();

  await expect(page.getByTestId('winner')).toHaveText(`${mama.name} gewinnt das Duell!`);
  await expect(page.getByTestId('prize-winner')).toContainText('Maneki-neko');
  await expect(page.getByTestId('prize-runner-up')).toContainText(`Trostpreis für ${papa.name}`);

  await page.getByTestId('review').locator('summary').click();
  await expect(page.getByTestId('review').locator('.review__item')).toHaveCount(quiz.questions.length);
});

test('Punkte und Fortschritt bleiben nach dem Neuladen erhalten', async ({ page }) => {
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

test('Ergebnis per Link teilen und auf einem anderen Gerät übernehmen', async ({ page, browser }) => {
  await playQuiz(page, papa, (index) => index % 2 === 0);
  const score = await page.getByTestId('final-score').locator('.score-stamp__value').textContent();
  await page.getByTestId('share').click();
  const link = await page.getByTestId('share-url').inputValue();
  expect(link).toContain('#/import/');

  const otherDevice = await browser.newContext();
  const other = await otherDevice.newPage();
  await other.goto(link);
  await expect(other.locator('.toast')).toContainText(`Das Ergebnis von ${papa.name} ist angekommen`);
  await expect(other.getByTestId(`banner-${papa.id}`)).toContainText(`${score} Punkte`);
  await expect(other.getByTestId(`banner-${mama.id}`)).toContainText('Hat noch nicht gespielt');
  await otherDevice.close();
});

test('ein kaputter Link wird freundlich abgelehnt', async ({ page }) => {
  await page.goto('#/import/kaputt');
  await expect(page.locator('.toast')).toContainText('ungültig');
  await expect(page).toHaveURL(/#\/duell$/);
});

test('Spielstände lassen sich zurücksetzen', async ({ page }) => {
  await startQuiz(page, mama);
  await answer(page, quiz.questions[0], true);
  await page.goto('#/verwalten');
  await page.getByTestId(`reset-${mama.id}`).click();
  await page.getByTestId('reset-confirm').click();
  await page.goto('./');
  await expect(page.getByTestId(`player-${mama.id}`)).toContainText('Quiz starten');
});

test('Tastatur: Antwort mit Zifferntaste wählen, mit Enter einloggen und weiter', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Nur am Computer relevant');
  const index = quiz.questions.findIndex((question) => question.type === 'single');
  test.skip(index !== 0, 'Erste Frage ist keine single-Frage');
  await startQuiz(page, mama);
  await page.keyboard.press('1');
  await expect(page.locator('input[name="choice"]:checked')).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('feedback')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('question')).toHaveText(quiz.questions[1].question);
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

// Hilfsfunktionen für die E2E-Tests. Sie lesen den echten Fragenkatalog,
// damit die Tests auch nach dem Austausch der Beispielfragen funktionieren.
import { expect, test } from '@playwright/test';
import quiz from '../../src/content/quiz.js';
import { maxScore, questionPoints } from '../../src/core/game.js';
import { encodeResult, quizFingerprint } from '../../src/core/share.js';

export { quiz };

export const [mama, papa] = quiz.players;

/**
 * Für Tests, die mehrere Fragen brauchen (z. B. „weiter bei Frage 3“). Solange der
 * Katalog beim Eintragen der Fragen noch kleiner ist, wird der Test übersprungen.
 */
export function needsQuestions(count) {
  const have = quiz.questions.length;
  test.skip(have < count, `Braucht mindestens ${count} Fragen im Katalog (gerade ${have})`);
}

export function optionLabel(page, text) {
  return page.locator('label.option').filter({ has: page.getByText(text, { exact: true }) });
}

/** Ein Wert, der sicher falsch ist. */
export function wrongResponse(question) {
  if (question.type === 'single') return question.options.find((option) => option !== question.answer);
  if (question.type === 'multiple') return [question.options.find((option) => !question.answer.includes(option))];
  if (question.type === 'number') return String(question.answer + (question.tolerance ?? 0) + 1000);
  return 'garantiert falsch xyz';
}

export function rightResponse(question) {
  if (question.type === 'single') return question.answer;
  if (question.type === 'multiple') return question.answer;
  if (question.type === 'number') return String(question.answer).replace('.', ',');
  return [].concat(question.answer)[0];
}

export async function enterResponse(page, question, response) {
  if (question.type === 'single') {
    await optionLabel(page, response).click();
  } else if (question.type === 'multiple') {
    for (const text of response) await optionLabel(page, text).click();
  } else {
    await page.locator('#answer-input').fill(response);
  }
}

export async function answer(page, question, correct) {
  await expect(page.getByTestId('question')).toHaveText(question.question);
  await enterResponse(page, question, correct ? rightResponse(question) : wrongResponse(question));
  await page.getByTestId('submit').click();
  await expect(page.getByTestId('feedback')).toBeVisible();
}

/** base: z. B. './?test' für den Testmodus. */
export async function startQuiz(page, player, base = '') {
  await page.goto(`${base}#/spieler/${player.id}`);
  await page.getByTestId('pledge').check();
  await page.getByTestId('start').click();
  await expect(page.getByTestId('question')).toHaveText(quiz.questions[0].question);
}

/** Spielt das komplette Quiz; correct(index) entscheidet, ob richtig geantwortet wird. */
export async function playQuiz(page, player, correct, base = '') {
  // Mit 25–50 echten Fragen dauert ein Durchgang länger: Zeitlimit des Tests mitwachsen lassen.
  test.info().setTimeout(test.info().timeout + quiz.questions.length * 2_000);
  await startQuiz(page, player, base);
  for (const [index, question] of quiz.questions.entries()) {
    await answer(page, question, correct(index));
    await page.getByTestId('next').click();
  }
  await expect(page).toHaveURL(new RegExp(`#/ergebnis/${player.id}$`));
}

/** Ergebnis-Code, wie ihn ein anderes Handy hochladen würde (fingerprint: z. B. alte Fragen). */
export function resultCode(player, { correct = () => true, fingerprint = quizFingerprint(quiz), finishedAt = Date.now() } = {}) {
  const perQuestion = quiz.questions.map((question, index) => (correct(index) ? 'correct' : 'wrong'));
  const score = quiz.questions.reduce((sum, question, index) => sum + (correct(index) ? questionPoints(quiz, question) : 0), 0);
  return encodeResult(player.id, {
    score,
    maxScore: maxScore(quiz),
    correctCount: perQuestion.filter((mark) => mark === 'correct').length,
    total: quiz.questions.length,
    jokersUsed: 0,
    perQuestion,
    durationMs: 15 * 60_000,
    finishedAt,
  }, fingerprint);
}

/** Der Code aus dem Ergebnis-Link auf der Ergebnisseite. */
export async function ownCode(page) {
  return (await page.getByTestId('share-url').inputValue()).split('#/import/')[1];
}

/** Siegerehrung enthüllen: auf den Knopf tippen und den Trommelwirbel abwarten. */
export async function reveal(page) {
  await page.getByTestId('reveal').click();
  await expect(page.getByTestId('winner')).toBeVisible({ timeout: 10_000 });
}

// Hilfsfunktionen für die E2E-Tests. Sie lesen den echten Fragenkatalog,
// damit die Tests auch nach dem Austausch der Beispielfragen funktionieren.
import { expect } from '@playwright/test';
import quiz from '../../src/content/quiz.js';

export { quiz };

export const [mama, papa] = quiz.players;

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
export async function playQuiz(page, player, correct) {
  await startQuiz(page, player);
  for (const [index, question] of quiz.questions.entries()) {
    await answer(page, question, correct(index));
    await page.getByTestId('next').click();
  }
  await expect(page).toHaveURL(new RegExp(`#/ergebnis/${player.id}$`));
}

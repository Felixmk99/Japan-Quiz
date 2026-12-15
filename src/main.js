import quiz from './content/quiz.js';
import { createApp } from './app.js';
import { STORAGE_KEY, createStore } from './core/storage.js';
import { validateQuiz } from './core/validate.js';
import { errorView } from './ui/views/manage.js';

const root = document.getElementById('app');
const errors = validateQuiz(quiz);

if (errors.length) {
  root.innerHTML = errorView(errors).value;
  console.error('Fehler im Fragenkatalog:', errors);
} else {
  // Testmodus: Adresse mit ?test öffnen – eigene Probe-Spielstände, Lösungen einblendbar.
  const testMode = new URLSearchParams(window.location.search).has('test');
  const store = createStore(globalThis.localStorage, testMode ? `${STORAGE_KEY}/test` : STORAGE_KEY);
  createApp({ root, quiz, store, testMode });
}

import quiz from './content/quiz.js';
import { createApp } from './app.js';
import { createStore } from './core/storage.js';
import { validateQuiz } from './core/validate.js';
import { errorView } from './ui/views/manage.js';

const root = document.getElementById('app');
const errors = validateQuiz(quiz);

if (errors.length) {
  root.innerHTML = errorView(errors).value;
  console.error('Fehler im Fragenkatalog:', errors);
} else {
  createApp({ root, quiz, store: createStore() });
}

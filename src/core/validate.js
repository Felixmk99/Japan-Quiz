// Prüft den Fragenkatalog auf Tippfehler und Unstimmigkeiten.
// Die Meldungen erscheinen in der Webseite (statt des Quiz) und in den Tests.
import { QUESTION_TYPES, normalizeText } from './answers.js';
import { parseLocalDate } from './countdown.js';
import { JOKER_IDS } from './jokers.js';

const CRESTS = ['geisha', 'samurai', 'sakura', 'fuji', 'nami', 'sensu'];
const isText = (value) => typeof value === 'string' && value.trim() !== '';

export function validateQuiz(quiz) {
  const errors = [];
  if (!quiz || typeof quiz !== 'object') return ['Die Quiz-Datei exportiert kein Objekt.'];

  if (!Array.isArray(quiz.players) || quiz.players.length !== 2) {
    errors.push('players: Es muss genau zwei Spieler geben (z. B. Mama und Papa).');
  } else {
    const ids = new Set();
    quiz.players.forEach((player, index) => {
      const where = `players[${index}]`;
      if (!/^[a-z0-9-]+$/.test(player?.id ?? '')) errors.push(`${where}: "id" darf nur a–z, 0–9 und "-" enthalten.`);
      if (ids.has(player?.id)) errors.push(`${where}: Die id "${player.id}" gibt es doppelt.`);
      ids.add(player?.id);
      if (!isText(player?.name)) errors.push(`${where}: "name" fehlt.`);
      if (player?.crest !== undefined && !CRESTS.includes(player.crest)) {
        errors.push(`${where}: "crest" muss eines davon sein: ${CRESTS.join(', ')}.`);
      }
    });
  }

  if (quiz.jokers !== undefined && (!Array.isArray(quiz.jokers) || quiz.jokers.some((id) => !JOKER_IDS.includes(id)))) {
    errors.push(`jokers: Erlaubt sind nur ${JOKER_IDS.join(', ')}.`);
  }
  if (quiz.onlineDuel !== undefined && quiz.onlineDuel !== null
    && !(typeof quiz.onlineDuel === 'string' && /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}\/?$/i.test(quiz.onlineDuel.trim()))) {
    errors.push('onlineDuel: die Adresse der Firebase-Datenbank, z. B. "https://japan-quiz-default-rtdb.europe-west1.firebasedatabase.app" (oder null).');
  }
  if (quiz.pointsPerQuestion !== undefined && !(Number.isInteger(quiz.pointsPerQuestion) && quiz.pointsPerQuestion > 0)) {
    errors.push('pointsPerQuestion: muss eine ganze Zahl größer 0 sein.');
  }
  for (const key of ['departureDate', 'returnDate', 'giftDate']) {
    if (quiz[key] && !parseLocalDate(quiz[key])) {
      errors.push(`${key}: Bitte im Format "JJJJ-MM-TT" angeben, z. B. "2027-04-01" (oder null).`);
    }
  }
  if (quiz.departureDate && quiz.giftDate && parseLocalDate(quiz.giftDate) >= parseLocalDate(quiz.departureDate)) {
    errors.push('giftDate: Das Buch sollte vor dem Abflug verschenkt werden, aber giftDate liegt nach departureDate.');
  }
  if (quiz.departureDate && quiz.returnDate && parseLocalDate(quiz.returnDate) <= parseLocalDate(quiz.departureDate)) {
    errors.push('returnDate: Die Rückkehr muss nach dem Abflug liegen (departureDate).');
  }
  if (quiz.book?.cover !== undefined && quiz.book.cover !== null
    && !(typeof quiz.book.cover === 'string' && quiz.book.cover.trim() !== '')) {
    errors.push('book.cover: Pfad zum Bild als Text, z. B. "assets/book-cover.jpg" (oder weglassen).');
  }
  if (quiz.book?.pages !== undefined && quiz.book.pages !== null
    && !(Number.isInteger(quiz.book.pages) && quiz.book.pages > 0)) {
    errors.push('book.pages: muss eine ganze Zahl größer 0 sein (oder weglassen).');
  }

  if (!Array.isArray(quiz.questions) || quiz.questions.length === 0) {
    errors.push('questions: Es gibt noch keine Fragen.');
    return errors;
  }
  const ids = new Set();
  quiz.questions.forEach((question, index) => {
    const where = `Frage ${index + 1}${question?.id ? ` („${question.id}“)` : ''}`;
    errors.push(...validateQuestion(question).map((message) => `${where}: ${message}`));
    if (question?.page !== undefined) {
      const last = Number.isInteger(quiz.book?.pages) ? quiz.book.pages : Infinity;
      if (!(Number.isInteger(question.page) && question.page >= 1 && question.page <= last)) {
        errors.push(`${where}: "page" ist die Seite im Buch, eine ganze Zahl${last < Infinity ? ` von 1 bis ${last}` : ' ab 1'}.`);
      }
    }
    if (question?.id) {
      if (ids.has(question.id)) errors.push(`${where}: Die id gibt es doppelt.`);
      ids.add(question.id);
    }
  });
  return errors;
}

export function validateQuestion(question) {
  const errors = [];
  if (!question || typeof question !== 'object') return ['ist kein Objekt.'];
  if (!/^[a-z0-9-]+$/.test(question.id ?? '')) errors.push('"id" fehlt oder enthält andere Zeichen als a–z, 0–9 und "-".');
  if (!QUESTION_TYPES.includes(question.type)) {
    errors.push(`"type" muss eines davon sein: ${QUESTION_TYPES.join(', ')}.`);
    return errors;
  }
  if (!isText(question.question)) errors.push('"question" (der Fragetext) fehlt.');
  if (question.points !== undefined && !(Number.isInteger(question.points) && question.points > 0)) {
    errors.push('"points" muss eine ganze Zahl größer 0 sein.');
  }
  if (question.typos !== undefined && typeof question.typos !== 'boolean') {
    errors.push('"typos" muss true oder false sein.');
  }
  for (const key of ['hint', 'explanation', 'category', 'image']) {
    if (question[key] !== undefined && !isText(question[key])) errors.push(`"${key}" muss ein Text sein.`);
  }

  if (question.type === 'single' || question.type === 'multiple') {
    const options = question.options;
    if (!Array.isArray(options) || options.length < 2 || !options.every(isText)) {
      errors.push('"options" braucht mindestens zwei Antwortmöglichkeiten (als Text).');
      return errors;
    }
    if (new Set(options).size !== options.length) errors.push('"options" enthält eine Antwort doppelt.');
    const answers = Array.isArray(question.answer) ? question.answer : [question.answer];
    if (question.type === 'single' && Array.isArray(question.answer)) {
      errors.push('Bei "single" ist genau eine Antwort richtig, "answer" ist also ein Text und keine Liste.');
    }
    if (question.type === 'multiple' && (!Array.isArray(question.answer) || question.answer.length === 0)) {
      errors.push('Bei "multiple" ist "answer" eine Liste der richtigen Antworten, z. B. ["Nara", "Kyoto"].');
    } else if (question.type === 'multiple' && question.answer.length === 1) {
      errors.push('Bei "multiple" steht über der Frage „Mehrere Antworten sind richtig“, also bitte mindestens zwei richtige Antworten. Ist nur eine richtig: type: \'single\'.');
    } else if (question.type === 'multiple' && new Set(question.answer).size >= options.length) {
      errors.push('Bei "multiple" sollte mindestens eine Antwort falsch sein, sonst reicht es, alles anzukreuzen.');
    }
    if (new Set(answers).size !== answers.length) errors.push('"answer" enthält eine Antwort doppelt.');
    for (const answer of answers) {
      if (!options.includes(answer)) {
        errors.push(`Die richtige Antwort „${answer}“ steht nicht (genau so geschrieben) in "options".`);
      }
    }
  }

  if (question.type === 'number') {
    if (typeof question.answer !== 'number' || !Number.isFinite(question.answer)) {
      errors.push('Bei "number" muss "answer" eine Zahl sein, z. B. 3776 (ohne Anführungszeichen).');
    }
    if (question.tolerance !== undefined && !(typeof question.tolerance === 'number' && question.tolerance >= 0)) {
      errors.push('"tolerance" muss eine Zahl ≥ 0 sein.');
    }
    if (question.unit !== undefined && !isText(question.unit)) errors.push('"unit" muss ein Text sein.');
  }

  if (question.type === 'text') {
    const answers = Array.isArray(question.answer) ? question.answer : [question.answer];
    if (answers.length === 0 || !answers.every(isText) || answers.some((answer) => normalizeText(answer) === '')) {
      errors.push('Bei "text" ist "answer" ein Text oder eine Liste erlaubter Schreibweisen.');
    }
  }
  return errors;
}

// Prüft die echten Fragen (alle mit "page") gegen die Regeln aus CLAUDE.md, soweit sich das
// maschinell prüfen lässt: Antwortzahl, Joker, Tipps, Einheiten, Längen, Verräter, Abwechslung.
// Ob eine Frage Spaß macht und die falschen Antworten wirklich locken, bleibt Handarbeit.
//
//   npm run check:fragen    Übersicht aller Fragen, danach Fehler und Hinweise
//
// Die Fehler prüft auch `npm test` (tests/unit/questions.test.js). Hinweise sind zum Abwägen
// gedacht (Reihenfolge, Mischung, knappe Toleranz) und dürfen stehen bleiben.
import { pathToFileURL } from 'node:url';
import { acceptedTexts, correctIndices, describeCorrectAnswer, formatNumber } from '../src/core/answers.js';
import { looksLikeYear } from '../src/core/jokers.js';
import { validateQuiz } from '../src/core/validate.js';

const MACRONS = /[āēīōūĀĒĪŌŪ]/;
const NONE_OR_ALL = /alle genannten|alle davon|alle oben|keine davon|keine der genannten|keine dieser/i;
const MAX_QUESTION = 200;
const MAX_OPTION = 80;
const MAX_EXPLANATION = 400;
const MAX_TEXT_LETTERS = 12;
// So viele Stationen hat der Tokaido (src/content/tokaido.js): eine Frage pro Station.
const MAX_QUESTIONS = 53;

const letters = (text) => text.match(/\p{L}|\p{N}/gu)?.length ?? 0;
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Kommt "part" als eigenes Wort (oder eigene Wortgruppe) in "text" vor? */
const mentions = (text, part) => new RegExp(`(^|[^\\p{L}\\p{N}])${escape(String(part).trim())}($|[^\\p{L}\\p{N}])`, 'iu').test(text);
const texts = (question) => [question.question, question.hint, question.explanation, question.category, question.unit,
  ...(question.options ?? []), ...[].concat(question.answer)].filter((value) => typeof value === 'string');

/** Fehler und Hinweise zu einer einzelnen (echten) Frage. */
function checkQuestion(question, thisYear) {
  const errors = [];
  const warnings = [];
  if (typeof question.category !== 'string' || !question.category.trim()) errors.push('"category" (das Kapitel) fehlt.');
  if (typeof question.explanation !== 'string' || !question.explanation.trim()) {
    errors.push('"explanation" fehlt (Pflicht: warum es stimmt, dazu ein Kultur-Häppchen).');
  } else if (question.explanation.length > MAX_EXPLANATION) {
    errors.push(`"explanation" ist zu lang (${question.explanation.length} Zeichen, höchstens ${MAX_EXPLANATION}, also ein bis drei kurze Sätze).`);
  }
  if (question.question.length > MAX_QUESTION) {
    errors.push(`Der Fragetext ist zu lang (${question.question.length} Zeichen, höchstens ${MAX_QUESTION}, also höchstens zwei kurze Sätze).`);
  }
  if (texts(question).some((text) => MACRONS.test(text))) errors.push('Romaji ohne Längenstriche schreiben (Tokyo statt Tōkyō), die Schriften haben kein ō oder ū.');
  const options = question.options ?? [];
  if (options.some((option) => NONE_OR_ALL.test(option))) errors.push('Kein „Alle genannten“ oder „Keine davon“ als Antwort.');
  const long = options.find((option) => option.length > MAX_OPTION);
  if (long) errors.push(`Die Antwort „${long.slice(0, 30)}…“ ist zu lang fürs Handy (höchstens ${MAX_OPTION} Zeichen).`);

  if (question.type === 'single') {
    if (options.length !== 4) errors.push(`"single" braucht genau vier Antworten (hat ${options.length}). Dann streicht der Katana-Joker zwei falsche.`);
    const wrong = options.filter((option) => option !== question.answer);
    const longestWrong = Math.max(...wrong.map((option) => option.trim().length));
    const right = question.answer.trim().length;
    if (right > longestWrong * 1.2 && right > longestWrong + 3) {
      errors.push(`Die richtige Antwort „${question.answer}“ ist deutlich die längste und verrät sich so. Eine falsche ähnlich lang machen.`);
    }
    if (!question.hint) {
      errors.push('"single" braucht einen eigenen "hint". Sonst nennt das Orakel nur eine falsche Antwort, schwächer als das Katana.');
    } else {
      if (mentions(question.hint, question.answer)) errors.push('Der "hint" verrät die richtige Antwort.');
      const named = wrong.find((option) => mentions(question.hint, option));
      if (named) errors.push(`Der "hint" nennt die Antwort „${named}“. Lieber einen Anhaltspunkt zum Inhalt geben.`);
    }
  }

  if (question.type === 'multiple') {
    const right = correctIndices(question).length;
    const wrong = options.length - right;
    if (options.length < 4 || options.length > 5) errors.push(`"multiple" braucht vier oder fünf Antworten (hat ${options.length}).`);
    if (right < 2 || right > 3) errors.push(`"multiple" braucht zwei bis drei richtige Antworten (hat ${right}).`);
    if (wrong < 2) errors.push(`"multiple" braucht mindestens zwei falsche Antworten (hat ${wrong}), sonst geht der Katana-Joker nicht.`);
  }

  if (question.type === 'number') {
    const year = looksLikeYear(question, thisYear);
    const tolerance = question.tolerance;
    if (tolerance === undefined) errors.push('"number" braucht eine "tolerance" (bei sehr bekannten Jahreszahlen auch 0).');
    if (!year && !question.unit) {
      errors.push('"number" braucht eine "unit" (außer bei Jahreszahlen). Ohne Einheit hält das Orakel z. B. 1600 Tempel für eine Jahreszahl.');
    }
    if (year && tolerance > 20) errors.push(`Die "tolerance" ${tolerance} ist für eine Jahreszahl zu großzügig (höchstens 20).`);
    if (!year && tolerance > Math.abs(question.answer) * 0.25) {
      errors.push(`Die "tolerance" ${formatNumber(tolerance)} ist zu großzügig (höchstens etwa 25 % von ${formatNumber(question.answer)}).`);
    }
    if (!year && tolerance !== undefined && Math.abs(question.answer) >= 10 && tolerance < Math.abs(question.answer) * 0.1) {
      warnings.push(`Die "tolerance" ${formatNumber(tolerance)} ist knapp. Gedacht sind 10 bis 20 %, außer die Zahl sitzt bei Lesern genau.`);
    }
    if (question.hint && new RegExp(`(^|\\D)${escape(formatNumber(question.answer))}(\\D|$)`).test(question.hint)) {
      errors.push('Der "hint" verrät die richtige Zahl.');
    }
  }

  if (question.type === 'text') {
    const [main] = acceptedTexts(question);
    if (letters(main) <= 5 && !question.hint) {
      errors.push(`Bei kurzen Wörtern wie „${main}“ verrät der automatische Tipp (Anfangsbuchstabe und Länge) fast alles: eigenen "hint" schreiben.`);
    }
    if (question.hint && acceptedTexts(question).some((text) => mentions(question.hint, text))) errors.push('Der "hint" verrät die richtige Antwort.');
    if (letters(main) > MAX_TEXT_LETTERS) warnings.push(`„${main}“ ist lang zum Eintippen. Wäre die Frage als "single" besser?`);
  }
  return { errors, warnings };
}

/**
 * errors: Regeln, die jede echte Frage erfüllen muss (prüft auch npm test).
 * warnings: Hinweise zum Abwägen (Reihenfolge, Mischung, knappe Toleranz, lange Wörter).
 * Solange es nur die Beispielfragen gibt (ohne "page"), wird nichts geprüft.
 */
export function questionIssues(quiz, thisYear = new Date().getFullYear()) {
  const errors = [];
  const warnings = [];
  const questions = quiz.questions;
  const real = questions.filter((question) => question.page !== undefined);
  if (!real.length) return { errors, warnings, real };

  questions.forEach((question, index) => {
    const where = `Frage ${index + 1} („${question.id}“)`;
    if (question.page === undefined) {
      errors.push(`${where}: "page" fehlt. Alle echten Fragen brauchen die Seite, und die Beispielfragen kommen weg.`);
      return;
    }
    const found = checkQuestion(question, thisYear);
    errors.push(...found.errors.map((issue) => `${where}: ${issue}`));
    warnings.push(...found.warnings.map((issue) => `${where}: ${issue}`));
  });

  for (let index = 2; index < questions.length; index += 1) {
    const [a, b, c] = questions.slice(index - 2, index + 1);
    if (a.type === b.type && b.type === c.type) {
      errors.push(`Fragen ${index - 1} bis ${index + 1}: dreimal "${c.type}" hintereinander. Umsortieren oder einen anderen Typ nehmen.`);
    }
  }

  questions.forEach((question, index) => {
    const before = questions[index - 1];
    if (before && question.page < before.page) {
      warnings.push(`Frage ${index + 1} („${question.id}“, Seite ${question.page}) steht nach Seite ${before.page}. Die Reihenfolge soll ungefähr dem Buch folgen.`);
    }
  });
  const singles = real.filter((question) => question.type === 'single').length;
  if (real.length >= 10 && (singles < real.length / 3 || singles > real.length / 2)) {
    warnings.push(`${singles} von ${real.length} Fragen sind "single". Gedacht ist ein Drittel bis die Hälfte.`);
  }
  if (real.length > MAX_QUESTIONS) warnings.push(`${real.length} Fragen, gedacht sind höchstens ${MAX_QUESTIONS}. Zum Schluss gemeinsam kürzen.`);
  return { errors, warnings, real };
}

/** Übersicht zum Durchsehen: eine Zeile pro Frage, dann Mischung und Kapitel. */
export function overview(quiz) {
  const rows = quiz.questions.map((question, index) => [
    String(index + 1).padStart(3),
    String(question.page ?? '–').padStart(5),
    question.type.padEnd(8),
    (question.category ?? '–').slice(0, 24).padEnd(24),
    question.id.slice(0, 26).padEnd(26),
    describeCorrectAnswer(question),
  ].join('  '));
  const count = (key) => Object.entries(quiz.questions.reduce((all, question) => {
    const value = question[key] ?? '–';
    return { ...all, [value]: (all[value] ?? 0) + 1 };
  }, {})).map(([value, number]) => `${value} ${number}`).join(', ');
  return [
    ` Nr  Seite  ${'Typ'.padEnd(8)}  ${'Kapitel'.padEnd(24)}  ${'id'.padEnd(26)}  Richtig`,
    ...rows,
    '',
    `${quiz.questions.length} Fragen. Typen: ${count('type')}.`,
    `Kapitel: ${count('category')}.`,
  ].join('\n');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { default: quiz } = await import('../src/content/quiz.js');
  const broken = validateQuiz(quiz);
  if (broken.length) {
    console.log(`Die Quiz-Datei hat Fehler:\n${broken.map((error) => `- ${error}`).join('\n')}`);
    process.exit(1);
  }
  const { errors, warnings, real } = questionIssues(quiz);
  console.log(overview(quiz));
  if (!real.length) console.log('\nNoch keine echten Fragen (mit "page"), die Regeln greifen erst dann.');
  if (errors.length) console.log(`\nFehler (${errors.length}):\n${errors.map((error) => `- ${error}`).join('\n')}`);
  if (warnings.length) console.log(`\nHinweise (${warnings.length}):\n${warnings.map((warning) => `- ${warning}`).join('\n')}`);
  if (real.length && !errors.length && !warnings.length) console.log('\nAlles im grünen Bereich.');
  process.exitCode = errors.length ? 1 : 0;
}

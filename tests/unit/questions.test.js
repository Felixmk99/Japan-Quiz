// Die Regeln für gute Fragen aus CLAUDE.md, soweit sie sich prüfen lassen (scripts/check-questions.mjs).
import { describe, expect, it } from 'vitest';
import realQuiz from '../../src/content/quiz.js';
import { questionIssues } from '../../scripts/check-questions.mjs';
import { hintFor, katanaCuts } from '../../src/core/jokers.js';
import { makeQuiz } from './fixtures.js';

const THIS_YEAR = 2026;

const good = () => [
  {
    id: 'torii', type: 'single', page: 12, category: 'Religion',
    question: 'Ihr geht auf einen Schrein zu und unter einem roten Tor hindurch. Wie heißt es?',
    options: ['Torii', 'Ema', 'Shimenawa', 'Komainu'], answer: 'Torii',
    hint: 'Es steht nicht vor, sondern über dem Weg.',
    explanation: '鳥居 Torii markiert den Übergang in den heiligen Bereich.',
  },
  {
    id: 'hauptstaedte', type: 'multiple', page: 30, category: 'Geschichte',
    question: 'Welche Städte waren einmal Hauptstadt?',
    options: ['Kyoto', 'Nara', 'Sapporo', 'Hiroshima'], answer: ['Kyoto', 'Nara'],
    explanation: 'Erst Nara, dann über tausend Jahre Kyoto.',
  },
  {
    id: 'shinkansen-start', type: 'number', page: 41, category: 'Unterwegs',
    question: 'Seit wann fährt der Shinkansen?', answer: 1964, tolerance: 5,
    explanation: 'Pünktlich zu den Olympischen Spielen in Tokyo.',
  },
  {
    id: 'onsen', type: 'text', page: 55, category: 'Alltag',
    question: 'Wie heißt ein heißes Quellbad?', answer: ['Onsen', 'heiße Quelle'],
    hint: 'Ein kurzes Wort, das man vor dem Baden gründlich abgeduscht betritt.',
    explanation: '温泉 Onsen: erst waschen, dann baden.',
  },
  {
    id: 'tempel', type: 'number', page: 60, category: 'Religion',
    question: 'Wie viele Tempel gibt es in Kyoto ungefähr?', answer: 1600, tolerance: 200, unit: 'Tempel',
    explanation: 'Dazu kommen noch Hunderte Schreine.',
  },
];
const quizWith = (questions) => makeQuiz({ questions });
const errorsFor = (questions) => questionIssues(quizWith(questions), THIS_YEAR).errors.join('\n');
const change = (index, changes) => good().map((question, i) => (i === index ? { ...question, ...changes } : question));

describe('Regeln für gute Fragen', () => {
  it('der echte Fragenkatalog hält sie ein', () => {
    expect(questionIssues(realQuiz).errors).toEqual([]);
  });

  it('greifen erst, wenn es echte Fragen (mit Seite) gibt', () => {
    expect(questionIssues(makeQuiz(), THIS_YEAR)).toMatchObject({ errors: [], warnings: [] });
  });

  it('lassen gute Fragen durch, und dort passen alle Joker', () => {
    const { errors, warnings } = questionIssues(quizWith(good()), THIS_YEAR);
    expect(errors).toEqual([]);
    expect(warnings).toEqual([]);
    for (const question of good()) {
      if (question.type === 'single' || question.type === 'multiple') expect(katanaCuts(question)).toBeGreaterThan(0);
      expect(hintFor(question)).toBeTruthy();
    }
  });

  it.each([
    ['Beispielfragen ohne Seite', [...good(), { id: 'alt', type: 'text', question: 'Zug?', answer: 'Shinkansen' }], /"page" fehlt/],
    ['fehlendes Kapitel', change(0, { category: undefined }), /"category"/],
    ['fehlende Erklärung', change(0, { explanation: undefined }), /"explanation" fehlt/],
    ['zu lange Erklärung', change(0, { explanation: 'Sehr lang. '.repeat(40) }), /"explanation" ist zu lang/],
    ['zu langer Fragetext', change(0, { question: `${'Ihr steht am Schrein. '.repeat(10)}Wie heißt es?` }), /Fragetext ist zu lang/],
    ['Längenstriche', change(1, { options: ['Kyōto', 'Nara', 'Sapporo', 'Hiroshima'], answer: ['Kyōto', 'Nara'] }), /Längenstriche/],
    ['„Alle genannten“', change(1, { options: ['Kyoto', 'Nara', 'Sapporo', 'Alle genannten'] }), /Alle genannten/],
    ['zu lange Antwort', change(1, { options: ['Kyoto', 'Nara', 'Sapporo', `Hiroshima${' und Umgebung'.repeat(8)}`] }), /zu lang fürs Handy/],
    ['single mit drei Antworten', change(0, { options: ['Torii', 'Ema', 'Komainu'] }), /genau vier Antworten/],
    ['single ohne eigenen Tipp', change(0, { hint: undefined }), /eigenen "hint"/],
    ['Tipp verrät die Antwort', change(0, { hint: 'Fängt an wie Torii.' }), /verrät die richtige Antwort/],
    ['Tipp nennt eine falsche Antwort', change(0, { hint: 'Ein Ema ist es nicht.' }), /nennt die Antwort „Ema“/],
    ['richtige Antwort deutlich die längste', change(0, {
      options: ['Ein großes rotes Tor', 'Ema', 'Shimenawa', 'Komainu'], answer: 'Ein großes rotes Tor',
    }), /deutlich die längste/],
    ['multiple mit nur einer falschen', change(1, {
      options: ['Kyoto', 'Nara', 'Kamakura', 'Sapporo'], answer: ['Kyoto', 'Nara', 'Kamakura'],
    }), /mindestens zwei falsche Antworten.*Katana/],
    ['multiple mit sechs Antworten', change(1, {
      options: ['Kyoto', 'Nara', 'Sapporo', 'Hiroshima', 'Osaka', 'Sendai'],
    }), /vier oder fünf Antworten/],
    ['number ohne Toleranz', change(2, { tolerance: undefined }), /braucht eine "tolerance"/],
    ['Zahl ohne Einheit (keine Jahreszahl)', change(4, { unit: undefined, answer: 160000, tolerance: 20000 }), /braucht eine "unit"/],
    ['zu großzügige Toleranz bei Jahreszahlen', change(2, { tolerance: 30 }), /Jahreszahl zu großzügig/],
    ['zu großzügige Toleranz', change(4, { tolerance: 500 }), /zu großzügig \(höchstens etwa 25 %/],
    ['Tipp verrät die Zahl', change(4, { hint: 'Es sind 1600 Stück.' }), /verrät die richtige Zahl/],
    ['kurzes Wort ohne eigenen Tipp', change(3, { hint: undefined }), /kurzen Wörtern wie „Onsen“/],
    ['Tipp verrät das Wort', change(3, { hint: 'Auf Deutsch: heiße Quelle.' }), /verrät die richtige Antwort/],
    ['dreimal derselbe Typ', [good()[0], { ...good()[0], id: 'b', page: 13 }, { ...good()[0], id: 'c', page: 14 }], /dreimal "single"/],
  ])('meldet: %s', (_, questions, message) => {
    expect(errorsFor(questions)).toMatch(message);
  });

  it('gibt Hinweise zu Reihenfolge, knapper Toleranz und langen Wörtern', () => {
    const questions = good();
    questions[4] = { ...questions[4], page: 20, tolerance: 50 };
    questions[3] = { ...questions[3], answer: ['Shokuhinsampuru'], hint: 'Steht im Schaufenster.' };
    const { errors, warnings } = questionIssues(quizWith(questions), THIS_YEAR);
    expect(errors).toEqual([]);
    expect(warnings.join('\n')).toMatch(/Seite 20\) steht nach Seite 55/);
    expect(warnings.join('\n')).toMatch(/"tolerance" 50 ist knapp/);
    expect(warnings.join('\n')).toMatch(/„Shokuhinsampuru“ ist lang zum Eintippen/);
  });
});

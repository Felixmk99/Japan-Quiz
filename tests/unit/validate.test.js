import { describe, expect, it } from 'vitest';
import realQuiz from '../../src/content/quiz.js';
import { validateQuiz } from '../../src/core/validate.js';
import { makeQuiz } from './fixtures.js';

describe('Der echte Fragenkatalog (src/content/quiz.js)', () => {
  it('ist fehlerfrei', () => {
    expect(validateQuiz(realQuiz)).toEqual([]);
  });
});

describe('validateQuiz', () => {
  it('akzeptiert einen gültigen Katalog', () => {
    expect(validateQuiz(makeQuiz())).toEqual([]);
  });

  const withQuestion = (question) => makeQuiz({ questions: [{ id: 'x', question: 'Frage?', ...question }] });
  const errorsFor = (question) => validateQuiz(withQuestion(question)).join('\n');

  it.each([
    ['unbekannter Typ', { type: 'essay' }, /"type" muss/],
    ['fehlender Fragetext', { type: 'text', answer: 'a', question: '' }, /Fragetext/],
    ['zu wenige Optionen', { type: 'single', options: ['a'], answer: 'a' }, /mindestens zwei/],
    ['Antwort nicht in Optionen', { type: 'single', options: ['a', 'b'], answer: 'c' }, /„c“ steht nicht/],
    ['single mit Liste', { type: 'single', options: ['a', 'b'], answer: ['a'] }, /keine Liste/],
    ['multiple ohne Liste', { type: 'multiple', options: ['a', 'b'], answer: 'a' }, /Liste der richtigen/],
    ['doppelte Optionen', { type: 'single', options: ['a', 'a'], answer: 'a' }, /doppelt/],
    ['Zahl als Text', { type: 'number', answer: '3776' }, /eine Zahl sein/],
    ['negative Toleranz', { type: 'number', answer: 1, tolerance: -1 }, /tolerance/],
    ['leere Textantwort', { type: 'text', answer: ['  '] }, /erlaubter Schreibweisen/],
    ['ungültige Punkte', { type: 'text', answer: 'a', points: 0 }, /points/],
    ['ungültige id', { type: 'text', answer: 'a', id: 'Mit Leerzeichen' }, /"id"/],
    ['typos kein Wahrheitswert', { type: 'text', answer: 'a', typos: 'nein' }, /"typos"/],
  ])('meldet: %s', (_, question, message) => {
    expect(errorsFor(question)).toMatch(message);
  });

  it('meldet doppelte Frage-ids', () => {
    const quiz = makeQuiz();
    quiz.questions.push({ ...quiz.questions[0] });
    expect(validateQuiz(quiz).join()).toMatch(/gibt es doppelt/);
  });

  it('meldet Probleme mit Spielern und Einstellungen', () => {
    expect(validateQuiz(makeQuiz({ players: [{ id: 'mama', name: 'Mama' }] })).join()).toMatch(/genau zwei Spieler/);
    expect(validateQuiz(makeQuiz({ jokers: ['telefon'] })).join()).toMatch(/jokers/);
    expect(validateQuiz(makeQuiz({ departureDate: 'bald' })).join()).toMatch(/departureDate/);
    expect(validateQuiz(makeQuiz({ departureDate: '2027-02-30' })).join()).toMatch(/departureDate/);
    expect(validateQuiz(makeQuiz({ giftDate: '24.12.2026' })).join()).toMatch(/giftDate/);
    expect(validateQuiz(makeQuiz({ departureDate: '2026-12-01', giftDate: '2026-12-24' })).join()).toMatch(/nach departureDate/);
    expect(validateQuiz(makeQuiz({ book: { title: 'x', author: 'y', pages: -3 } })).join()).toMatch(/book\.pages/);
    expect(validateQuiz(makeQuiz({ book: { title: 'x', author: 'y', cover: 42 } })).join()).toMatch(/book\.cover/);
    expect(validateQuiz(makeQuiz({ onlineDuel: 'http://unsicher.example.com' })).join()).toMatch(/onlineDuel/);
    expect(validateQuiz(makeQuiz({ onlineDuel: 'https://quiz-default-rtdb.europe-west1.firebasedatabase.app/' }))).toEqual([]);
    expect(validateQuiz(makeQuiz({ departureDate: '2027-04-01T10:30', giftDate: '2026-12-24' }))).toEqual([]);
    expect(validateQuiz(makeQuiz({ questions: [] })).join()).toMatch(/noch keine Fragen/);
    const crest = makeQuiz();
    crest.players[0].crest = 'drache';
    expect(validateQuiz(crest).join()).toMatch(/crest/);
  });
});

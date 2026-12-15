import { describe, expect, it } from 'vitest';
import {
  describeCorrectAnswer, describeResponse, isCorrect, isResponseComplete, joinGerman,
  normalizeText, numberDirection, parseNumber,
} from '../../src/core/answers.js';
import { makeQuiz } from './fixtures.js';

const [single, multi, number, text] = makeQuiz().questions;

describe('normalizeText', () => {
  it('ignoriert Groß-/Kleinschreibung, Akzente, Satzzeichen und Leerraum', () => {
    expect(normalizeText('  Tōkyō-Tower! ')).toBe('tokyo tower');
    expect(normalizeText('Straße')).toBe('strasse');
    expect(normalizeText(undefined)).toBe('');
  });
});

describe('parseNumber', () => {
  it.each([
    ['3776', 3776],
    ['3.776', 3776],
    ['3 776', 3776],
    ['1.234.567', 1234567],
    ['1,5', 1.5],
    ['1.5', 1.5],
    ['1.234,5', 1234.5],
    ['-12', -12],
    [42, 42],
  ])('liest %s als %s', (input, expected) => {
    expect(parseNumber(input)).toBe(expected);
  });

  it.each(['', 'abc', '12abc', '1,2,3'])('lehnt "%s" ab', (input) => {
    expect(parseNumber(input)).toBeNaN();
  });
});

describe('isCorrect', () => {
  it('single: nur der Index der richtigen Antwort zählt', () => {
    expect(isCorrect(single, 0)).toBe(true);
    expect(isCorrect(single, 1)).toBe(false);
    expect(isCorrect(single, null)).toBe(false);
  });

  it('multiple: genau die richtigen Antworten, Reihenfolge egal', () => {
    expect(isCorrect(multi, [1, 0])).toBe(true);
    expect(isCorrect(multi, [0])).toBe(false);
    expect(isCorrect(multi, [0, 1, 2])).toBe(false);
    expect(isCorrect(multi, 0)).toBe(false);
  });

  it('number: innerhalb der Toleranz ist richtig', () => {
    expect(isCorrect(number, '3.776')).toBe(true);
    expect(isCorrect(number, 3826)).toBe(true);
    expect(isCorrect(number, 3827)).toBe(false);
    expect(isCorrect({ ...number, tolerance: undefined }, 3777)).toBe(false);
  });

  it('text: jede erlaubte Schreibweise, unabhängig von Groß-/Kleinschreibung', () => {
    expect(isCorrect(text, ' shinkansen ')).toBe(true);
    expect(isCorrect(text, 'bullet-train')).toBe(true);
    expect(isCorrect(text, 'ICE')).toBe(false);
    expect(isCorrect(text, '')).toBe(false);
  });
});

describe('isResponseComplete', () => {
  it('erkennt, ob man schon abschicken kann', () => {
    expect(isResponseComplete(single, undefined)).toBe(false);
    expect(isResponseComplete(single, 2)).toBe(true);
    expect(isResponseComplete(multi, [])).toBe(false);
    expect(isResponseComplete(multi, [3])).toBe(true);
    expect(isResponseComplete(number, 'viel')).toBe(false);
    expect(isResponseComplete(number, '12')).toBe(true);
    expect(isResponseComplete(text, '  ')).toBe(false);
  });
});

describe('Texte für die Anzeige', () => {
  it('beschreibt die richtige Antwort', () => {
    expect(describeCorrectAnswer(single)).toBe('Torii');
    expect(describeCorrectAnswer(multi)).toBe('Kyoto und Nara');
    expect(describeCorrectAnswer(number)).toBe('3.776 m (± 50 m zählt als richtig)');
    expect(describeCorrectAnswer(text)).toBe('Shinkansen');
  });

  it('beschreibt die gegebene Antwort', () => {
    expect(describeResponse(single, 1)).toBe('Pagode');
    expect(describeResponse(multi, [1, 0])).toBe('Kyoto und Nara');
    expect(describeResponse(number, 4000)).toBe('4.000 m');
    expect(describeResponse(text, '')).toBe('–');
  });

  it('zählt auf Deutsch auf', () => {
    expect(joinGerman(['A'])).toBe('A');
    expect(joinGerman(['A', 'B', 'C'])).toBe('A, B und C');
  });

  it('sagt bei Zahlen, ob zu hoch oder zu niedrig', () => {
    expect(numberDirection(number, 5000)).toBe('high');
    expect(numberDirection(number, 100)).toBe('low');
    expect(numberDirection(number, 3776)).toBeNull();
  });
});

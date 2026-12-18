import { describe, expect, it } from 'vitest';
import {
  describeCorrectAnswer, describeResponse, editDistance, evaluate, formatNumber, isCorrect, isResponseComplete, joinGerman,
  normalizeText, numberDirection, parseNumber, typoAllowance,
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
    ['ca. 3.700 m', 3700],
    ['~ 3 776 m', 3776],
    ['47 Präfekturen', 47],
    ['etwa 1,5 Mio.', 1_500_000],
    ['14 Millionen', 14_000_000],
    ['1,4 Mio Einwohner', 1_400_000],
    ['eine Million', NaN],
    ['2 Mrd.', 2_000_000_000],
    ['12 Tausend', 12_000],
    ['3,5 Tsd. Yen', 3_500],
    ['1868 n. Chr.', 1868],
  ])('liest %s als %s', (input, expected) => {
    expect(parseNumber(input)).toBe(expected);
  });

  it('rechnet in die Einheit um, wenn die Frage in Millionen fragt', () => {
    expect(parseNumber('14 Mio.', 'Mio.')).toBe(14);
    expect(parseNumber('14 Millionen', 'Mio. Einwohner')).toBe(14);
    expect(parseNumber('14', 'Mio.')).toBe(14);
    expect(parseNumber('2 Mrd.', 'Mio.')).toBe(2_000);
    expect(parseNumber('14 Millionen', 'Einwohner')).toBe(14_000_000);
  });

  it('versteht ausgeschriebene Zahlen auch bei Fragen in Millionen', () => {
    expect(parseNumber('8.000.000', 'Mio. Kami')).toBe(8);
    expect(parseNumber('8000000', 'Mio. Kami')).toBe(8);
    expect(parseNumber('3.000.000.000', 'Mrd. Masken')).toBe(3);
    expect(parseNumber('3000 Mio.', 'Mrd. Masken')).toBe(3);
    expect(parseNumber('1,5', 'Mrd. Masken')).toBe(1.5);
    expect(parseNumber('800', 'Mio. Kami')).toBe(800);
  });

  it('wertet Zahlwörter bei Zahlenfragen richtig', () => {
    const tokyo = { id: 'tokio', type: 'number', question: 'Einwohner?', answer: 14_000_000, tolerance: 1_000_000 };
    expect(isCorrect(tokyo, 'ca. 14 Millionen')).toBe(true);
    expect(isCorrect(tokyo, '14')).toBe(false);
    expect(numberDirection(tokyo, '20 Mio.')).toBe('high');
    expect(describeResponse(tokyo, '14 Mio')).toBe('14.000.000');
    const inMillions = { ...tokyo, answer: 14, tolerance: 1, unit: 'Mio.' };
    expect(isCorrect(inMillions, '14 Millionen')).toBe(true);
    expect(describeResponse(inMillions, '14 Mio.')).toBe('14 Mio.');
    expect(isCorrect(inMillions, '14.000.000')).toBe(true);
    expect(describeResponse(inMillions, '14.000.000')).toBe('14 Mio.');
  });

  it.each(['', 'abc', 'zwölf', '3 oder 4', '1,2,3', '1e3'])('lehnt "%s" ab', (input) => {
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

describe('evaluate', () => {
  it('multiple: Teilpunkte, aber falsche Kreuze ziehen ab', () => {
    const reis = {
      type: 'multiple', options: ['Sushi', 'Onigiri', 'Mochi', 'Udon', 'Tempura'], answer: ['Sushi', 'Onigiri', 'Mochi'],
    };
    expect(evaluate(reis, [0, 1, 2])).toEqual({ credit: 1, correct: true, typo: false });
    expect(evaluate(reis, [0, 1]).credit).toBeCloseTo(2 / 3);
    expect(evaluate(reis, [0, 1, 3]).credit).toBeCloseTo(1 / 3);
    expect(evaluate(reis, [0, 1, 2, 3, 4]).credit).toBeCloseTo(1 / 3);
    expect(evaluate(reis, [3, 4]).credit).toBe(0);
    expect(evaluate(multi, [0, 1, 2, 3])).toEqual({ credit: 0, correct: false, typo: false });
  });

  it('text: kleine Tippfehler zählen als richtig, bei kurzen Wörtern nicht', () => {
    expect(evaluate(text, 'Shinkasen')).toEqual({ credit: 1, correct: true, typo: true });
    expect(evaluate(text, 'Shinkanzen').correct).toBe(true);
    expect(evaluate(text, 'Schnellzug').correct).toBe(false);
    expect(evaluate({ type: 'text', answer: 'Yen' }, 'Jen').correct).toBe(false);
    expect(evaluate({ ...text, typos: false }, 'Shinkasen').correct).toBe(false);
  });

  it('typoAllowance und editDistance', () => {
    expect([typoAllowance('Yen'), typoAllowance('Kyoto'), typoAllowance('Shinkansen')]).toEqual([0, 1, 2]);
    expect(editDistance('kyoto', 'tokyo')).toBe(4);
    expect(editDistance('', 'abc')).toBe(3);
  });

  it('single und number geben nur ganz oder gar nicht', () => {
    expect(evaluate(single, 0).credit).toBe(1);
    expect(evaluate(single, 1).credit).toBe(0);
    expect(evaluate(number, 'ca. 3.800 m').credit).toBe(1);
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
    expect(describeCorrectAnswer(number)).toBe('3776 m (± 50 m zählt als richtig)');
    expect(describeCorrectAnswer(text)).toBe('Shinkansen');
  });

  it('beschreibt die gegebene Antwort', () => {
    expect(describeResponse(single, 1)).toBe('Pagode');
    expect(describeResponse(multi, [1, 0])).toBe('Kyoto und Nara');
    expect(describeResponse(number, 4000)).toBe('4000 m');
    expect(describeResponse(text, '')).toBe('–');
  });

  it('schreibt Jahreszahlen ohne Punkt, große Zahlen mit', () => {
    expect(formatNumber(1868)).toBe('1868');
    expect(formatNumber(14125)).toBe('14.125');
    expect(formatNumber(1.5)).toBe('1,5');
    expect(formatNumber(-660)).toBe('-660');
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

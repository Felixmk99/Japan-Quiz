import { describe, expect, it } from 'vitest';
import { daysUntil, formatDuration, kanjiNumber } from '../../src/ui/views/common.js';
import { html, raw } from '../../src/ui/html.js';

describe('html', () => {
  it('maskiert Inhalte, damit Fragen kein HTML einschleusen können', () => {
    const text = '<img src=x onerror="alert(1)">';
    expect(html`<p title="${text}">${text}</p>`.value)
      .toBe('<p title="&lt;img src=x onerror=&quot;alert(1)&quot;&gt;">&lt;img src=x onerror=&quot;alert(1)&quot;&gt;</p>');
  });

  it('fügt verschachtelte Vorlagen, Listen und raw() unverändert ein', () => {
    const items = ['a', 'b'].map((item) => html`<li>${item}</li>`);
    expect(html`<ul>${items}</ul>${raw('<br>')}${null}${false}`.value).toBe('<ul><li>a</li><li>b</li></ul><br>');
  });
});

describe('Anzeige-Helfer', () => {
  it.each([[1, '一'], [3, '三'], [10, '十'], [12, '十二'], [20, '二十'], [47, '四十七'], [120, '120']])(
    'kanjiNumber(%s) = %s',
    (value, expected) => expect(kanjiNumber(value)).toBe(expected),
  );

  it('formatiert die Spieldauer', () => {
    expect(formatDuration(null)).toBeNull();
    expect(formatDuration(20_000)).toBe('1 Minute');
    expect(formatDuration(14 * 60_000)).toBe('14 Minuten');
    expect(formatDuration(75 * 60_000)).toBe('1 Std. 15 Min.');
  });

  it('zählt die Tage bis zur Reise', () => {
    const today = new Date(2026, 11, 24, 18, 0);
    expect(daysUntil('2026-12-24', today)).toBe(0);
    expect(daysUntil('2027-01-01', today)).toBe(8);
    expect(daysUntil('2026-12-01', today)).toBeLessThan(0);
  });
});

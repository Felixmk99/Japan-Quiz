import { describe, expect, it } from 'vitest';
import { formatDuration, kanjiNumber } from '../../src/ui/views/common.js';
import { namahageSays } from '../../src/ui/views/home.js';
import { html, raw } from '../../src/ui/html.js';
import { countdown } from '../../src/core/countdown.js';
import { newProgress, startQuiz, submitAnswer } from '../../src/core/game.js';
import { createState, updatePlayer } from '../../src/core/state.js';
import { quizView } from '../../src/ui/views/quiz.js';
import { makeQuiz } from './fixtures.js';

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
});

describe('Der Namahage', () => {
  const settings = { departureDate: '2027-04-01', giftDate: '2026-12-24', pages: 272 };
  const says = (date, bothDone = false) => namahageSays(countdown(date, settings), bothDone);

  it('passt seinen Spruch der Restzeit an', () => {
    expect(says(new Date(2026, 11, 15))).toMatch(/Weihnachtsbaum.*24\.12\./);
    expect(says(new Date(2027, 0, 2))).toMatch(/^Noch \d+ Tage\?.*Nur 4 Seiten am Tag/);
    expect(says(new Date(2027, 1, 20))).toMatch(/Untersetzer/);
    expect(says(new Date(2027, 2, 25))).toMatch(/^7 Tage!!/);
    expect(says(new Date(2027, 2, 31, 20))).toMatch(/Morgen/);
    expect(says(new Date(2027, 3, 1, 8))).toMatch(/Itterasshai/);
    expect(says(new Date(2027, 4, 1))).toMatch(/Okaerinasai/);
    expect(says(new Date(2027, 0, 2), true)).toMatch(/zufrieden/);
  });

  it('grummelt der Reihe nach, wenn man ihn anstupst', () => {
    const cd = countdown(new Date(2027, 0, 2), settings);
    expect(namahageSays(cd, false, 0)).toMatch(/Grrr/);
    expect(namahageSays(cd, false, 1)).not.toBe(namahageSays(cd, false, 0));
  });
});

describe('Nach dem Antworten', () => {
  it('zeigt die Seite im Buch, wenn die Frage eine hat', () => {
    const render = (page) => {
      const quiz = makeQuiz({ book: { title: 'Japan', author: 'X', pages: 272 } });
      quiz.questions[0] = { ...quiz.questions[0], page, explanation: 'Torii stehen vor Schreinen.' };
      const answered = submitAnswer(startQuiz(newProgress(), quiz, 1), quiz, 0).progress;
      const state = updatePlayer(createState(quiz), 'mama', answered);
      const ui = { justAnswered: null, pendingJoker: null, selection: null, text: '', canSubmit: false };
      return quizView({ quiz, state, ui, now: new Date(), testMode: false }, quiz.players[0]).value;
    };
    expect(render(42)).toContain('Nachzulesen im Buch auf Seite 42.');
    expect(render(undefined)).not.toContain('Nachzulesen');
    expect(render(undefined)).toContain('Torii stehen vor Schreinen.');
  });
});

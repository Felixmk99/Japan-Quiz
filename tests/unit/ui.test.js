import { describe, expect, it } from 'vitest';
import {
  duelEntries, formatDuration, kanjiNumber, playerStatus, scoresSecret,
} from '../../src/ui/views/common.js';
import { homeView, namahageSays } from '../../src/ui/views/home.js';
import { html, raw } from '../../src/ui/html.js';
import { countdown } from '../../src/core/countdown.js';
import { newProgress, nextQuestion, startQuiz, submitAnswer } from '../../src/core/game.js';
import { revealKey } from '../../src/core/ranking.js';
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
    expect(says(new Date(2026, 11, 24, 18))).toMatch(/^Merii Kurisumasu!/);
    expect(says(new Date(2026, 11, 31, 20))).toMatch(/Omisoka.*Bis Seite 23 geschafft\?/);
    expect(says(new Date(2027, 0, 1))).toMatch(/^Akemashite omedeto/);
    expect(says(new Date(2027, 0, 2))).toMatch(/^Noch \d+ Tage\?.*Nur 3 Seiten am Tag/);
    expect(says(new Date(2027, 1, 20))).toMatch(/Untersetzer/);
    expect(says(new Date(2027, 2, 25))).toMatch(/^7 Tage!!/);
    expect(says(new Date(2027, 2, 31, 20))).toMatch(/Morgen/);
    expect(says(new Date(2027, 3, 1, 8))).toMatch(/Itterasshai/);
    expect(says(new Date(2027, 4, 1))).toMatch(/Okaerinasai/);
    const trip = (date) => namahageSays(countdown(date, { ...settings, returnDate: '2027-04-18' }), false);
    expect(trip(new Date(2027, 3, 10))).toMatch(/Ihr seid in Japan/);
    expect(trip(new Date(2027, 3, 18))).toMatch(/Okaerinasai/);
    expect(says(new Date(2027, 0, 2), true)).toMatch(/zufrieden/);
  });

  it('grummelt der Reihe nach, wenn man ihn anstupst', () => {
    const cd = countdown(new Date(2027, 0, 2), settings);
    expect(namahageSays(cd, false, 0)).toMatch(/Grrr/);
    expect(namahageSays(cd, false, 1)).not.toBe(namahageSays(cd, false, 0));
  });
});

describe('Der Leseplan unter den Torii', () => {
  const quiz = makeQuiz({ departureDate: '2027-04-01', giftDate: '2026-12-24', book: { title: 'Japan', author: 'X', pages: 272 } });
  const plan = (now, bothDone = false) => {
    let state = createState(quiz);
    if (bothDone) {
      for (const id of ['mama', 'papa']) {
        let progress = startQuiz(newProgress(), quiz, 1);
        for (const response of [0, [0, 1], 3776, 'Shinkansen']) {
          progress = nextQuestion(submitAnswer(progress, quiz, response).progress, quiz, 2);
        }
        state = updatePlayer(state, id, progress);
      }
    }
    const page = homeView({ quiz, state, now, ui: {}, culture: { fact: 0, phrase: 0, fortune: null, grumble: null } }).value;
    const match = page.match(/data-testid="pages-per-day">([\s\S]*?)<\/p>/);
    return match ? match[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : null;
  };

  it('zeigt vor Weihnachten das Pensum und danach, wo man heute sein sollte', () => {
    expect(plan(new Date(2026, 11, 15))).toBe('Ab dem 24.12.: 272 Seiten ÷ 98 Tage = nur 3 Seiten am Tag.');
    expect(plan(new Date(2026, 11, 24, 18))).toBe('Ab heute: 272 Seiten ÷ 98 Tage = nur 3 Seiten am Tag.');
    expect(plan(new Date(2027, 2, 21))).toBe('Lesetag 88 von 98: Mit 3 Seiten am Tag seid ihr heute etwa auf Seite 245.');
    expect(plan(new Date(2027, 2, 31, 20))).toMatch(/^Letzter Lesetag! .*Seite 272/);
    expect(plan(new Date(2027, 3, 1, 8))).toBeNull();
  });

  it('ist zufrieden, wenn beide schon gespielt haben', () => {
    expect(plan(new Date(2027, 2, 21), true)).toMatch(/Quiz gemacht/);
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

describe('Geheime Punkte', () => {
  const quiz = makeQuiz();
  const finished = () => {
    let progress = startQuiz(newProgress(), quiz, 1);
    for (const response of [0, [0, 1], 3776, 'Shinkansen']) {
      progress = nextQuestion(submitAnswer(progress, quiz, response).progress, quiz, 2);
    }
    return progress;
  };

  it('bleiben geheim, bis beide fertig sind und die Siegerehrung enthüllt ist', () => {
    let state = createState(quiz);
    expect(scoresSecret(quiz, state)).toBe(true);
    state = updatePlayer(state, 'mama', finished());
    expect(scoresSecret(quiz, state)).toBe(true);
    state = updatePlayer(state, 'papa', finished());
    expect(scoresSecret(quiz, state)).toBe(true);
    state = { ...state, revealed: revealKey(duelEntries(quiz, state)) };
    expect(scoresSecret(quiz, state)).toBe(false);
  });

  it('der Status nennt Punkte nur, wenn sie nicht mehr geheim sind, und Zwischenstände nie', () => {
    expect(playerStatus(quiz, finished(), { secret: true }).text).toBe('Fertig · Punkte bleiben geheim');
    expect(playerStatus(quiz, finished()).text).toBe('Fertig · 50 Punkte');
    const playing = nextQuestion(submitAnswer(startQuiz(newProgress(), quiz, 1), quiz, 0).progress, quiz);
    expect(playerStatus(quiz, playing).text).toBe('Pausiert bei Frage 2 von 4');
  });
});

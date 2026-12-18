import { describe, expect, it } from 'vitest';
import { GOAL, NOTES, START, STATIONS, stationFor } from '../../src/content/tokaido.js';
import { newProgress, nextQuestion, startQuiz, submitAnswer } from '../../src/core/game.js';
import { createState, updatePlayer } from '../../src/core/state.js';
import { quizView } from '../../src/ui/views/quiz.js';
import { makeQuiz } from './fixtures.js';

const fiftyThree = { questions: Array.from({ length: 53 }, (_, index) => ({ id: `q${index}` })) };

describe('Tokaido', () => {
  it('hat 53 verschiedene Stationen in Romaji ohne Längenstriche, von Edo nach Kyoto', () => {
    expect(STATIONS).toHaveLength(53);
    expect(new Set(STATIONS).size).toBe(53);
    for (const name of [...STATIONS, START.name, GOAL.name]) expect(name).toMatch(/^[A-Z][a-z]+$/);
    expect([STATIONS[0], STATIONS[9], STATIONS[52]]).toEqual(['Shinagawa', 'Hakone', 'Otsu']);
    expect(Object.keys(NOTES).every((name) => STATIONS.includes(name))).toBe(true);
  });

  it('bei 53 Fragen ist jede Frage genau eine Station', () => {
    expect(stationFor(fiftyThree, 0)).toEqual({ number: 1, name: 'Shinagawa', note: null });
    expect(stationFor(fiftyThree, 9)).toEqual({ number: 10, name: 'Hakone', note: NOTES.Hakone });
    expect(stationFor(fiftyThree, 52)).toEqual({ number: 53, name: 'Otsu', note: null });
    expect(STATIONS.map((_, index) => stationFor(fiftyThree, index).name)).toEqual(STATIONS);
  });

  it('verteilt andere Kataloge gleichmäßig über den ganzen Weg', () => {
    const small = makeQuiz();
    expect(small.questions.map((_, index) => stationFor(small, index).number)).toEqual([1, 18, 36, 53]);
    expect(stationFor({ questions: [{}] }, 0).name).toBe('Shinagawa');
    expect(stationFor(small, 99).name).toBe('Otsu');
  });
});

describe('Der Weg über der Frage', () => {
  const quiz = makeQuiz({ book: { title: 'Japan', author: 'X', pages: 272 } });
  const render = (progress, ui = {}) => {
    const state = updatePlayer(createState(quiz), 'mama', progress);
    const base = { justAnswered: null, pendingJoker: null, selection: null, text: '', canSubmit: false, walking: false };
    return quizView({ quiz, state, ui: { ...base, ...ui }, now: new Date(), testMode: false }, quiz.players[0]).value;
  };

  it('zeigt Station, Wanderer und gelaufene Abschnitte, das Wappen nur auf dem Weg', () => {
    const started = startQuiz(newProgress(), quiz, 1);
    const first = render(started);
    expect(first).toContain('data-testid="road"');
    expect(first).toMatch(/Station 1 von 53 · <strong>Shinagawa<\/strong>/);
    expect(first).toContain('aria-label="Frage 1 von 4, auf dem Tokaido bei Station 1, Shinagawa."');
    expect(first.match(/class="road__walker"[^>]*>\s*<svg class="crest/)).not.toBeNull();
    expect(first).not.toMatch(/quiz-bar__player">\s*<svg/);
    expect(first).not.toContain('road__step');

    const second = nextQuestion(submitAnswer(started, quiz, 0).progress, quiz, 2);
    const html = render(second, { walking: true });
    expect(html.match(/class="road__step /g)).toHaveLength(1);
    expect(html).toMatch(/road__step is-correct\s+is-new/);
    expect(html).toContain('class="road is-walking"');
    expect(html).toContain('Bisher 1 richtig, 0 teilweise, 0 falsch.');
    expect(render(second)).not.toContain('is-walking');
  });
});

import { PRIZE_LORE } from '../../content/culture.js';
import { finalSummary } from '../../core/game.js';
import { describeCorrectAnswer } from '../../core/answers.js';
import { PRIZES, decideDuel, rankFor } from '../../core/ranking.js';
import { sakuraPetals, trophy } from '../art.js';
import { html } from '../html.js';
import { layout, playerCrest, playerStatus } from './common.js';
import { needsShare, shareBox } from './player.js';

function banner(quiz, entry, record, outcome) {
  const status = playerStatus(quiz, record);
  const rank = entry.summary ? rankFor(entry.summary.score, entry.summary.maxScore) : null;
  return html`
    <article class="banner ${outcome ? `banner--${outcome}` : ''}" data-testid="banner-${entry.id}">
      <div class="banner__crest">${playerCrest(entry)}</div>
      <h2 class="banner__name">${entry.name}</h2>
      ${entry.summary
        ? html`
          <p class="banner__score"><strong>${entry.summary.score}</strong> <span>${entry.summary.score === 1 ? 'Punkt' : 'Punkte'}</span></p>
          <p class="banner__detail"><span>${entry.summary.correctCount} von ${entry.summary.total} richtig${entry.summary.partialCount ? `, ${entry.summary.partialCount} teilweise` : ''}</span> <span>${entry.summary.jokersUsed} Joker eingesetzt</span></p>
          <p class="banner__rank"><span lang="ja" aria-hidden="true">${rank.kanji}</span> ${rank.title}</p>`
        : html`
          <p class="banner__waiting">${status.key === 'playing' ? status.text : 'Hat noch nicht gespielt'}</p>
          <a class="button button--primary" href="#/spieler/${entry.id}">${status.cta}</a>`}
    </article>`;
}

function prize(kind, heading, name, text, testid) {
  return html`
    <figure class="prize prize--${kind}" data-testid="${testid}">
      ${trophy(kind)}
      <figcaption>
        <p class="prize__heading">${heading}</p>
        <p class="prize__name">${name}</p>
        <p class="prize__text">${text}</p>
        ${PRIZE_LORE[kind] ? html`<p class="prize__lore">${PRIZE_LORE[kind]}</p>` : ''}
      </figcaption>
    </figure>`;
}

function ceremony(duel) {
  if (duel.tie) {
    return html`
      <section class="ceremony" aria-labelledby="ceremony-title">
        <h2 id="ceremony-title" class="ceremony__title">Unentschieden!</h2>
        ${prize(PRIZES.tie.kind, 'Für euch beide', PRIZES.tie.name, PRIZES.tie.text, 'prize-tie')}
      </section>`;
  }
  const reason = duel.decidedBy === 'jokers'
    ? `Punktgleich – aber ${duel.winner.name} hat weniger Joker gebraucht.`
    : `Mit ${duel.winner.summary.score} zu ${duel.runnerUp.summary.score} Punkten.`;
  return html`
    <section class="ceremony" aria-labelledby="ceremony-title">
      <p class="ceremony__kanji" lang="ja" aria-hidden="true">優勝</p>
      <h2 id="ceremony-title" class="ceremony__title" data-testid="winner">${duel.winner.name} gewinnt das Duell!</h2>
      <p class="ceremony__reason">${reason}</p>
      <div class="prizes">
        ${prize(PRIZES.winner.kind, `Für ${duel.winner.name}`, PRIZES.winner.name, PRIZES.winner.text, 'prize-winner')}
        ${prize(PRIZES.runnerUp.kind, `Trostpreis für ${duel.runnerUp.name}`, PRIZES.runnerUp.name, PRIZES.runnerUp.text, 'prize-runner-up')}
      </div>
    </section>`;
}

function review(quiz, entries) {
  const MARKS = { correct: ['◯', 'richtig'], partial: ['△', 'teilweise'], wrong: ['✕', 'falsch'] };
  const mark = (value) => {
    const [symbol, label] = MARKS[value] ?? ['–', 'nicht beantwortet'];
    return html`<span class="mark mark--${value ?? 'none'}" title="${label}">${symbol}<span class="visually-hidden">${label}</span></span>`;
  };
  return html`
    <details class="card review" data-testid="review">
      <summary>Die Auflösung: alle Fragen im Vergleich</summary>
      <ol class="review__list">
        ${quiz.questions.map((question, index) => html`
          <li class="review__item">
            <p class="review__question">${question.question}</p>
            <p class="review__answer">Richtig: <strong>${describeCorrectAnswer(question)}</strong></p>
            <p class="review__marks">
              ${entries.map((entry) => html`<span class="review__player">${entry.name} ${mark(entry.summary.perQuestion[index])}</span>`)}
            </p>
          </li>`)}
      </ol>
    </details>`;
}

export function duelView(ctx) {
  const { quiz, state } = ctx;
  const entries = quiz.players.map((player) => ({ ...player, summary: finalSummary(state.players[player.id], quiz) }));
  const duel = decideDuel(entries);
  const outcomeFor = (entry) => {
    if (!duel.finished) return null;
    if (duel.tie) return 'tie';
    return duel.winner.id === entry.id ? 'winner' : 'runner-up';
  };
  const localPlayers = quiz.players.filter((player) => state.players[player.id].status === 'done' && needsShare(ctx, player));

  return layout(html`
    <section class="duel" aria-labelledby="duel-title">
      ${duel.finished ? sakuraPetals() : ''}
      <header class="duel__header">
        <p class="eyebrow"><span lang="ja">決戦</span> · Kessen</p>
        <h1 id="duel-title" class="display" tabindex="-1">Das große Duell</h1>
      </header>
      <div class="duel__board">
        ${entries.map((entry, index) => html`
          ${index === 1 ? html`<div class="duel__vs" aria-hidden="true"><span lang="ja">対</span>VS</div>` : ''}
          ${banner(quiz, entry, state.players[entry.id], outcomeFor(entry))}`)}
      </div>

      ${duel.finished
        ? html`${ceremony(duel)}${review(quiz, entries)}`
        : html`
          <p class="duel__waiting" data-testid="duel-waiting">
            ${duel.waitingFor.length === 2
              ? 'Noch hat niemand gespielt. Wer traut sich zuerst?'
              : `Das Duell wartet noch auf ${duel.waitingFor[0].name}. Erst wenn ihr beide fertig seid, wird die Trophäe verliehen – und die Auflösung freigeschaltet. ${ctx.online
                ? `Spielt ${duel.waitingFor[0].name} auf einem anderen Handy, geht es hier von selbst weiter, sobald ${duel.waitingFor[0].name} fertig ist.`
                : `Hat ${duel.waitingFor[0].name} schon auf einem anderen Handy gespielt? Dann einfach den Ergebnis-Link von ${duel.waitingFor[0].name} hier öffnen.`}`}
          </p>`}
      ${localPlayers.map((player) => shareBox(ctx, player))}
    </section>
  `, { ...ctx, wide: true });
}


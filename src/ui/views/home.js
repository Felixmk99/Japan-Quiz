import { decideDuel } from '../../core/ranking.js';
import { waveHero } from '../art.js';
import { html } from '../html.js';
import { daysUntil, layout, playerCrest, playerStatus, points } from './common.js';

function scrollCard(quiz, player, record) {
  const status = playerStatus(quiz, record);
  return html`
    <a class="scroll" href="#/spieler/${player.id}" data-status="${status.key}" data-testid="player-${player.id}">
      <span class="scroll__rod" aria-hidden="true"></span>
      <span class="scroll__body">
        <span class="scroll__crest">${playerCrest(player)}</span>
        <span class="scroll__name">${player.name}</span>
        <span class="scroll__status">${status.text}</span>
        <span class="button ${status.key === 'done' ? 'button--ghost' : 'button--primary'} scroll__cta">${status.cta}</span>
      </span>
      <span class="scroll__rod scroll__rod--bottom" aria-hidden="true"></span>
    </a>`;
}

function duelTeaser(quiz, state, summaries) {
  const duel = decideDuel(summaries);
  let text;
  if (duel.finished) {
    text = duel.tie
      ? 'Unentschieden! Schaut euch an, wer welche Frage wusste.'
      : `${duel.winner.name} hat gewonnen – die Trophäe wartet!`;
  } else if (duel.waitingFor.length === 2) {
    text = 'Sobald ihr beide fertig seid, wird hier die Siegerin oder der Sieger gekürt.';
  } else {
    const done = summaries.find((entry) => entry.summary);
    text = `${done.name} hat vorgelegt: ${points(done.summary.score)}. Jetzt fehlt noch ${duel.waitingFor[0].name}!`;
  }
  return html`
    <a class="duel-teaser" href="#/duell" data-testid="duel-teaser">
      <span class="duel-teaser__kanji" aria-hidden="true">決戦</span>
      <span class="duel-teaser__body">
        <span class="duel-teaser__title">Das große Duell</span>
        <span class="duel-teaser__text">${text}</span>
      </span>
      <span class="duel-teaser__arrow" aria-hidden="true">→</span>
    </a>`;
}

function countdown(quiz) {
  if (!quiz.departureDate) return '';
  const days = daysUntil(quiz.departureDate);
  if (days < 0) return '';
  const text = days === 0 ? 'Heute geht es los nach Japan!' : days === 1 ? 'Morgen geht es los nach Japan!' : null;
  return html`
    <p class="countdown">
      ${text ?? html`Noch <strong>${days}</strong> Tage bis zur Reise nach Japan`}
    </p>`;
}

export function homeView(ctx) {
  const { quiz, state } = ctx;
  const summaries = quiz.players.map((player) => ({
    ...player,
    summary: playerStatus(quiz, state.players[player.id]).summary ?? null,
  }));
  return layout(html`
    <section class="hero" aria-labelledby="title">
      <div class="print">${waveHero()}</div>
      <div class="hero__text">
        <p class="eyebrow">Zum Buch „${quiz.book.title}“</p>
        <h1 id="title" class="display" tabindex="-1">${quiz.title}</h1>
        <p class="lead">${quiz.intro}</p>
        ${countdown(quiz)}
      </div>
    </section>

    <section class="players" aria-labelledby="players-title">
      <h2 id="players-title" class="section-title"><span class="section-title__kanji" aria-hidden="true">誰</span>Wer spielt?</h2>
      <div class="scrolls">
        ${quiz.players.map((player) => scrollCard(quiz, player, state.players[player.id]))}
      </div>
    </section>

    <section class="home-duel" aria-label="Duell">
      ${duelTeaser(quiz, state, summaries)}
    </section>
  `, { ...ctx, wide: true, plain: true });
}

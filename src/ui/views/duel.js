import { PRIZE_LORE } from '../../content/culture.js';
import { describeCorrectAnswer } from '../../core/answers.js';
import { PRIZES, decideDuel, duelStats, rankFor } from '../../core/ranking.js';
import { sakuraPetals, seal, taiko, trophy } from '../art.js';
import { html } from '../html.js';
import {
  awaitingReveal, duelEntries, genitive, layout, playerCrest, playerStatus, scoresSecret,
} from './common.js';
import { needsShare, shareBox } from './player.js';

/** hidden: Die Punkte bleiben noch geheim. waiting: Der andere spielt noch (sonst wartet die Enthüllung). */
function banner(quiz, entry, record, outcome, hidden, waiting) {
  const status = playerStatus(quiz, record, { secret: hidden });
  if (!entry.summary) {
    return html`
      <article class="banner" data-testid="banner-${entry.id}">
        <div class="banner__crest">${playerCrest(entry)}</div>
        <h2 class="banner__name">${entry.name}</h2>
        <p class="banner__waiting">${status.key === 'playing' ? status.text : 'Hat noch nicht gespielt'}</p>
        <a class="button button--primary" href="#/spieler/${entry.id}">${status.cta}</a>
      </article>`;
  }
  if (hidden) {
    return html`
      <article class="banner banner--hidden" data-testid="banner-${entry.id}">
        <div class="banner__crest">${playerCrest(entry)}</div>
        <h2 class="banner__name">${entry.name}</h2>
        <p class="banner__score"><strong>?</strong> <span>Punkte</span></p>
        <p class="banner__detail">${waiting ? 'Fertig! Die Punkte bleiben geheim, bis ihr beide fertig seid.' : 'Fertig! Das Ergebnis ist noch verdeckt.'}</p>
      </article>`;
  }
  const { summary } = entry;
  const rank = rankFor(summary.score, summary.maxScore);
  return html`
    <article class="banner ${outcome ? `banner--${outcome}` : ''}" data-testid="banner-${entry.id}">
      <div class="banner__crest">${playerCrest(entry)}</div>
      <h2 class="banner__name">${entry.name}</h2>
      <p class="banner__score"><strong data-count="${summary.score}">${summary.score}</strong> <span>${summary.score === 1 ? 'Punkt' : 'Punkte'}</span></p>
      <p class="banner__detail"><span>${summary.correctCount} von ${summary.total} richtig${summary.partialCount ? `, ${summary.partialCount} teilweise` : ''}</span> <span>${summary.jokersUsed} Joker eingesetzt</span></p>
      <p class="banner__rank"><span lang="ja" aria-hidden="true">${rank.kanji}</span> ${rank.title}</p>
    </article>`;
}

/** Vor der Enthüllung: die Trommel und der große Knopf. */
function revealBox(ui) {
  const drumming = Boolean(ui.drumming);
  return html`
    <section class="reveal ${drumming ? 'reveal--drumming' : ''}" aria-labelledby="reveal-title" data-testid="reveal-box">
      ${taiko()}
      <div class="reveal__body">
        <p class="reveal__kanji" lang="ja" aria-hidden="true">結果発表</p>
        <h2 id="reveal-title" class="reveal__title" tabindex="-1">Wer hat gewonnen?</h2>
        <p class="reveal__text">Ihr seid beide fertig! Setzt euch zusammen, macht den Ton an und tippt dann auf den Knopf.</p>
        <button type="button" class="button button--primary button--large reveal__button" data-action="reveal" data-testid="reveal"
          ${drumming ? html`disabled` : ''}>${drumming ? 'Trommelwirbel …' : 'Ergebnis enthüllen'}</button>
        <p class="reveal__don" role="status">${drumming
          ? html`<span class="visually-hidden">Trommelwirbel …</span><span class="don don--1" lang="ja" aria-hidden="true">ドン</span> <span class="don don--2" lang="ja" aria-hidden="true">ドン</span> <span class="don don--3" lang="ja" aria-hidden="true">ドン!</span>`
          : ''}</p>
      </div>
    </section>`;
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

const certificateLink = html`
  <p class="ceremony__actions">
    <a class="button button--secondary" href="#/urkunde" data-testid="to-certificate">${seal('賞')} Zur Urkunde</a>
  </p>`;

function ceremony(duel) {
  if (duel.tie) {
    return html`
      <section class="ceremony" aria-labelledby="ceremony-title">
        <h2 id="ceremony-title" class="ceremony__title" tabindex="-1" data-testid="winner">Unentschieden!</h2>
        ${prize(PRIZES.tie.kind, 'Für euch beide', PRIZES.tie.name, PRIZES.tie.text, 'prize-tie')}
        ${certificateLink}
      </section>`;
  }
  const reason = duel.decidedBy === 'jokers'
    ? `Punktgleich, aber ${duel.winner.name} hat weniger Joker gebraucht.`
    : `Mit ${duel.winner.summary.score} zu ${duel.runnerUp.summary.score} Punkten.`;
  return html`
    <section class="ceremony" aria-labelledby="ceremony-title">
      <p class="ceremony__kanji" lang="ja" aria-hidden="true">優勝</p>
      <h2 id="ceremony-title" class="ceremony__title" tabindex="-1" data-testid="winner">${duel.winner.name} gewinnt das Duell!</h2>
      <p class="ceremony__reason">${reason}</p>
      <div class="prizes">
        ${prize(PRIZES.winner.kind, `Für ${duel.winner.name}`, PRIZES.winner.name, PRIZES.winner.text, 'prize-winner')}
        ${prize(PRIZES.runnerUp.kind, `Trostpreis für ${duel.runnerUp.name}`, PRIZES.runnerUp.name, PRIZES.runnerUp.text, 'prize-runner-up')}
      </div>
      ${certificateLink}
    </section>`;
}

/** Wer wusste was? Kacheln, Themen-Balken und Spezialgebiete. */
function whoKnew(quiz, entries) {
  const stats = duelStats(quiz, entries);
  const { together } = stats;
  const [a, b] = entries;
  const teamCount = stats.total - together.none;
  const tile = (kind, count, label, testid) => html`
    <li class="know__tile know__tile--${kind}" data-testid="${testid}">
      <strong>${count}</strong><span>${label}</span>
    </li>`;
  const bar = (entry, index, category) => html`
    <span class="know__bar know__bar--${index ? 'b' : 'a'}">
      <span class="know__bar-name">${entry.name}</span>
      <span class="know__bar-track"><span class="know__bar-fill" style="--share:${category.correct[index] / category.total}"></span></span>
      <span class="know__bar-value">${category.correct[index]}/${category.total}</span>
    </span>`;
  const specialties = entries
    .map((entry, index) => (stats.specialty[index] ? html`<li>${genitive(entry.name)} Spezialgebiet: <strong>${stats.specialty[index]}</strong></li>` : ''))
    .filter(Boolean);

  return html`
    <section class="card know" aria-labelledby="know-title" data-testid="who-knew">
      <h2 id="know-title" class="section-title"><span class="section-title__kanji" aria-hidden="true">知</span>Wer wusste was?</h2>
      <ul class="know__tiles">
        ${tile('both', together.both, 'wusstet ihr beide', 'know-both')}
        ${tile('a', together.only[0], `wusste nur ${a.name}`, 'know-a')}
        ${tile('b', together.only[1], `wusste nur ${b.name}`, 'know-b')}
        ${tile('none', together.none, 'wusste keiner', 'know-none')}
      </ul>
      <p class="know__team" data-testid="know-team">${together.none === 0
        ? 'Zusammen wusstet ihr wirklich alles. Als Team seid ihr unschlagbar!'
        : `Zusammen hättet ihr ${teamCount} von ${stats.total} Fragen gewusst. Als Team seid ihr also ziemlich gut.`}</p>
      ${stats.categories.length > 1 ? html`
        <h3 class="know__subtitle">Nach Themen</h3>
        <dl class="know__cats">
          ${stats.categories.map((category) => html`
            <div class="know__cat">
              <dt>${category.name}</dt>
              <dd>${bar(a, 0, category)}${bar(b, 1, category)}</dd>
            </div>`)}
        </dl>
        ${specialties.length ? html`<ul class="know__special" data-testid="specialties">${specialties}</ul>` : ''}` : ''}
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
            <p class="review__answer">Richtig: <strong>${describeCorrectAnswer(question)}</strong>${question.page ? ` · Seite ${question.page}` : ''}</p>
            <p class="review__marks">
              ${entries.map((entry) => html`<span class="review__player">${entry.name} ${mark(entry.summary.perQuestion[index])}</span>`)}
            </p>
          </li>`)}
      </ol>
    </details>`;
}

function waiting(ctx, duel) {
  const [missing] = duel.waitingFor;
  return html`
    <p class="duel__waiting" data-testid="duel-waiting">
      ${duel.waitingFor.length === 2
        ? 'Noch hat niemand gespielt. Wer traut sich zuerst?'
        : `Das Duell wartet noch auf ${missing.name}. Die Trophäe und die Auflösung gibt es erst, wenn ihr beide fertig seid. ${ctx.online
          ? `Spielt ${missing.name} auf einem anderen Handy, geht es hier von selbst weiter, sobald ${missing.name} fertig ist.`
          : `Hat ${missing.name} schon auf einem anderen Handy gespielt? Dann einfach den Ergebnis-Link von ${missing.name} hier öffnen.`}`}
    </p>`;
}

export function duelView(ctx) {
  const { quiz, state, ui } = ctx;
  const entries = duelEntries(quiz, state);
  const duel = decideDuel(entries);
  const hidden = awaitingReveal(quiz, state);
  const revealed = duel.finished && !hidden;
  const secret = scoresSecret(quiz, state);
  const outcomeFor = (entry) => {
    if (!revealed) return null;
    if (duel.tie) return 'tie';
    return duel.winner.id === entry.id ? 'winner' : 'runner-up';
  };
  const localPlayers = quiz.players.filter((player) => state.players[player.id].status === 'done' && needsShare(ctx, player));
  const classes = ['duel', ui?.drumming && hidden ? 'duel--drumming' : '', ui?.justRevealed && revealed ? 'duel--revealing' : '']
    .filter(Boolean).join(' ');

  let body;
  if (revealed) body = html`${ceremony(duel)}${whoKnew(quiz, entries)}${review(quiz, entries)}`;
  else if (hidden) body = revealBox(ui ?? {});
  else body = waiting(ctx, duel);

  return layout(html`
    <section class="${classes}" aria-labelledby="duel-title">
      ${revealed ? sakuraPetals() : ''}
      <header class="duel__header">
        <p class="eyebrow"><span lang="ja">決戦</span> · Kessen</p>
        <h1 id="duel-title" class="display" tabindex="-1">Das große Duell</h1>
      </header>
      <div class="duel__board">
        ${entries.map((entry, index) => html`
          ${index === 1 ? html`<div class="duel__vs" aria-hidden="true"><span lang="ja">対</span>VS</div>` : ''}
          ${banner(quiz, entry, state.players[entry.id], outcomeFor(entry), secret, !duel.finished)}`)}
      </div>
      ${body}
      ${localPlayers.map((player) => shareBox(ctx, player))}
    </section>
  `, { ...ctx, wide: true });
}

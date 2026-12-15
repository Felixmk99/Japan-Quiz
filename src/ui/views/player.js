import { enabledJokers, finalSummary, summarize } from '../../core/game.js';
import { JOKERS } from '../../core/jokers.js';
import { rankFor } from '../../core/ranking.js';
import { jokerIcon, seal } from '../art.js';
import { html } from '../html.js';
import { formatDuration, layout, maxPoints, otherPlayer, playerCrest, points } from './common.js';

export function introView(ctx, player) {
  const { quiz, state } = ctx;
  const record = state.players[player.id];
  const playing = record.status === 'playing';
  const jokers = enabledJokers(quiz);
  return layout(html`
    <section class="card intro" aria-labelledby="intro-title">
      <div class="intro__crest">${playerCrest(player, 'crest--large')}</div>
      <p class="eyebrow"><span lang="ja">こんにちは</span> · Konnichiwa</p>
      <h1 id="intro-title" class="display" tabindex="-1">Hallo ${player.name}!</h1>
      <p class="lead">
        ${playing
          ? `Schön, dass du wieder da bist. Du warst bei Frage ${record.index + 1} – ${points(summarize(record, quiz).score)} hast du schon.`
          : 'Du hast das Buch gelesen? Dann zeig, was hängen geblieben ist!'}
      </p>

      <ul class="facts">
        <li><strong>${quiz.questions.length}</strong> Fragen</li>
        <li><strong>${maxPoints(quiz)}</strong> Punkte möglich</li>
        <li><strong>${jokers.length}</strong> Joker</li>
      </ul>

      ${jokers.length ? html`
        <h2 class="subheading">Deine Joker – jeder nur einmal</h2>
        <ul class="joker-list">
          ${jokers.map((id) => html`
            <li class="joker-list__item ${record.jokers[id] ? 'is-used' : ''}">
              ${jokerIcon(id)}
              <span><strong>${JOKERS[id].name}</strong> <span class="joker-list__tag">${JOKERS[id].tagline}</span><br>
              ${JOKERS[id].description}${record.jokers[id] ? ' (schon verbraucht)' : ''}</span>
            </li>`)}
        </ul>` : ''}

      <h2 class="subheading">So geht’s</h2>
      <ol class="rules">
        <li>Jede Frage kannst du nur einmal beantworten – überleg gut, bevor du deine Antwort einloggst.</li>
        <li>Bei manchen Fragen sind mehrere Antworten richtig, bei anderen tippst du eine Zahl oder ein Wort ein.</li>
        <li>Du kannst jederzeit Pause machen. Dein Fortschritt bleibt auf diesem Gerät gespeichert.</li>
      </ol>

      <div class="intro__actions">
        ${playing
          ? html`<a class="button button--primary button--large" href="#/quiz/${player.id}" data-testid="continue">Weiter mit Frage ${record.index + 1}</a>`
          : html`<button class="button button--primary button--large" type="button" data-action="start" data-player="${player.id}" data-testid="start">
              Quiz starten <span lang="ja" class="button__ja">はじめ!</span>
            </button>`}
        <a class="button button--ghost" href="#/">Zurück</a>
      </div>
    </section>
  `, ctx);
}

export function shareBox(ctx, player) {
  const other = otherPlayer(ctx.quiz, player.id);
  return html`
    <section class="card share" aria-labelledby="share-title">
      <h2 id="share-title" class="subheading">Spielt ${other.name} auf einem anderen Gerät?</h2>
      <p>Dann schick ${other.name} dein Ergebnis. Wer den Link öffnet, sieht deine Punkte im Duell – deine Antworten bleiben geheim.</p>
      <button class="button button--secondary" type="button" data-action="share" data-player="${player.id}" data-testid="share">
        Ergebnis an ${other.name} senden
      </button>
      ${ctx.ui.shareUrl ? html`
        <label class="share__label" for="share-url">Oder diesen Link kopieren und verschicken:</label>
        <input id="share-url" class="share__url" type="text" readonly value="${ctx.ui.shareUrl}" data-action="select-all" data-testid="share-url">
      ` : ''}
    </section>`;
}

export function needsShare(ctx, player) {
  const record = ctx.state.players[player.id];
  const otherRecord = ctx.state.players[otherPlayer(ctx.quiz, player.id).id];
  return !record.imported && (otherRecord.status !== 'done' || otherRecord.imported);
}

export function resultView(ctx, player) {
  const { quiz, state } = ctx;
  const record = state.players[player.id];
  const summary = finalSummary(record, quiz);
  const rank = rankFor(summary.score, summary.maxScore);
  const other = otherPlayer(quiz, player.id);
  const otherDone = state.players[other.id].status === 'done';
  const duration = formatDuration(summary.durationMs);
  return layout(html`
    <section class="result" aria-labelledby="result-title">
      <div class="card result__card">
        <p class="eyebrow"><span lang="ja">お疲れ様</span> · Otsukaresama!</p>
        <h1 id="result-title" class="display" tabindex="-1">${record.imported ? `Das Ergebnis von ${player.name}` : `Geschafft, ${player.name}!`}</h1>
        <div class="score-stamp" data-testid="final-score">
          <span class="score-stamp__value">${summary.score}</span>
          <span class="score-stamp__label">von ${summary.maxScore} Punkten</span>
        </div>
        <ul class="stats">
          <li><strong>${summary.correctCount}</strong> von ${summary.total} richtig</li>
          <li><strong>${summary.jokersUsed}</strong> Joker eingesetzt</li>
          ${duration ? html`<li>in <strong>${duration}</strong></li>` : ''}
        </ul>
        <div class="rank" data-testid="rank">
          ${seal(rank.kanji, 'seal--large')}
          <div>
            <p class="rank__label">${record.imported ? 'Titel' : 'Dein Titel'}: <span lang="ja-Latn">${rank.reading}</span></p>
            <h2 class="rank__title">${rank.title}</h2>
            <p class="rank__text">${rank.text}</p>
          </div>
        </div>
        <div class="result__actions">
          ${otherDone
            ? html`<a class="button button--primary button--large" href="#/duell" data-testid="to-duel">Zum großen Duell</a>`
            : html`<a class="button button--primary button--large" href="#/">Jetzt ist ${other.name} dran!</a>`}
        </div>
      </div>
      ${needsShare(ctx, player) ? shareBox(ctx, player) : ''}
    </section>
  `, ctx);
}

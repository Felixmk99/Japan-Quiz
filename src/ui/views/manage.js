import { html } from '../html.js';
import {
  layout, playerCrest, playerStatus, scoresSecret,
} from './common.js';

function confirmButtons(target) {
  return html`
    <span class="confirm" role="group" aria-label="Wirklich zurücksetzen?">
      <span class="confirm__question">Wirklich? Das lässt sich nicht rückgängig machen.</span>
      <button type="button" class="button button--danger" data-action="reset-confirm" data-target="${target}" data-testid="reset-confirm">Ja, zurücksetzen</button>
      <button type="button" class="button button--ghost" data-action="reset-cancel">Abbrechen</button>
    </span>`;
}

export function manageView(ctx) {
  const { quiz, state, ui } = ctx;
  const secret = scoresSecret(quiz, state);
  return layout(html`
    <section class="card manage" aria-labelledby="manage-title">
      <h1 id="manage-title" class="display display--small" tabindex="-1">Spielstände verwalten</h1>
      <p>Die Spielstände liegen in diesem Browser auf diesem Gerät${ctx.online ? ', fertige Ergebnisse für die Siegerehrung auch online' : ''}. Hier kannst du sie zurücksetzen, zum Beispiel nachdem du das Quiz ausprobiert hast.</p>
      ${ctx.testMode
        ? html`<p class="manage__mode">Du bist im <strong>Testmodus</strong>: Hier geht es nur um die Probe-Spielstände.</p>`
        : html`<p class="manage__mode">Nur mal ausprobieren? Im <a href="${ctx.urls?.test ?? '?test'}" data-testid="enter-test">Testmodus</a> spielst du mit eigenen Probe-Spielständen und kannst dir die Lösungen anzeigen lassen. Die echten Spielstände bleiben, wie sie sind.</p>`}
      <ul class="manage__list">
        ${quiz.players.map((player) => html`
          <li class="manage__item">
            <span class="manage__player">${playerCrest(player, 'crest--small')} <strong>${player.name}</strong></span>
            <span class="manage__status">${playerStatus(quiz, state.players[player.id], { secret }).text}</span>
            ${ui.confirmReset === player.id
              ? confirmButtons(player.id)
              : html`<button type="button" class="button button--ghost" data-action="reset" data-target="${player.id}" data-testid="reset-${player.id}">Zurücksetzen</button>`}
          </li>`)}
      </ul>
      <div class="manage__all">
        ${ui.confirmReset === 'all'
          ? confirmButtons('all')
          : html`<button type="button" class="button button--ghost" data-action="reset" data-target="all" data-testid="reset-all">Alles zurücksetzen</button>`}
      </div>
      <p><a class="button button--secondary" href="#/">Zur Startseite</a></p>
    </section>
  `, ctx);
}

export function errorView(errors) {
  return html`
    <main id="main" class="main" tabindex="-1">
      <section class="card config-error" role="alert">
        <h1 class="display display--small">Hoppla, im Fragenkatalog stimmt etwas nicht</h1>
        <p>Bitte prüfe die Datei <code>src/content/quiz.js</code>:</p>
        <ul>${errors.map((error) => html`<li>${error}</li>`)}</ul>
      </section>
    </main>`;
}

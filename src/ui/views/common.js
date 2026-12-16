import { finalSummary, maxScore } from '../../core/game.js';
import { revealKey } from '../../core/ranking.js';
import { FAREWELL } from '../../content/culture.js';
import { crest, seal } from '../art.js';
import { html } from '../html.js';

const DIGITS = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

/** 1 → 一, 12 → 十二, 40 → 四十 (für die dekorative Fragennummer). */
export function kanjiNumber(value) {
  if (value < 1 || value > 99) return String(value);
  const tens = Math.floor(value / 10);
  const ones = value % 10;
  return `${tens > 1 ? DIGITS[tens] : ''}${tens ? '十' : ''}${DIGITS[ones]}`;
}

export function formatDuration(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return null;
  const minutes = Math.max(1, Math.round(ms / 60000));
  if (minutes < 60) return minutes === 1 ? '1 Minute' : `${minutes} Minuten`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return `${hours} Std.${rest ? ` ${rest} Min.` : ''}`;
}

export const points = (value) => (value === 1 ? '1 Punkt' : `${value} Punkte`);

export function playerById(quiz, id) {
  return quiz.players.find((player) => player.id === id) ?? null;
}

export function otherPlayer(quiz, id) {
  return quiz.players.find((player) => player.id !== id);
}

/** „Mamas“, „Papas“, aber „Klaus’“. */
export function genitive(name) {
  return /[sßxz]$/i.test(name) ? `${name}’` : `${name}s`;
}

/** Beide Spieler mit Endergebnis (oder summary: null), wie decideDuel sie braucht. */
export function duelEntries(quiz, state) {
  return quiz.players.map((player) => ({ ...player, summary: finalSummary(state.players[player.id], quiz) }));
}

/**
 * Sind beide fertig, aber die Siegerehrung wurde auf diesem Gerät noch nicht enthüllt?
 * Dann verraten Startseite und Duell noch nichts (keine Punkte, kein Sieger).
 */
export function awaitingReveal(quiz, state) {
  const key = revealKey(duelEntries(quiz, state));
  return key !== null && state.revealed !== key;
}

/**
 * Bleiben die Punkte noch geheim? Ja, bis beide fertig sind und die Siegerehrung auf diesem
 * Gerät enthüllt wurde. So kennt jeder nur seine eigenen Punkte, und erst der Trommelwirbel
 * verrät, wer gewonnen hat.
 */
export function scoresSecret(quiz, state) {
  const entries = duelEntries(quiz, state);
  const key = revealKey(entries);
  return key === null || state.revealed !== key;
}

/**
 * Kurzer Status eines Spielers für Karten und Übersichten.
 * secret: Punkte nicht verraten (siehe scoresSecret). Zwischenstände nennen nie Punkte.
 */
export function playerStatus(quiz, record, { secret = false } = {}) {
  const summary = finalSummary(record, quiz);
  if (summary) {
    const text = secret ? 'Fertig · Punkte bleiben geheim' : `Fertig · ${points(summary.score)}`;
    return { key: 'done', text, cta: 'Ergebnis ansehen', summary };
  }
  if (record?.status === 'playing') {
    const current = Math.min(record.index + 1, quiz.questions.length);
    return { key: 'playing', text: `Pausiert bei Frage ${current} von ${quiz.questions.length}`, cta: 'Weiterspielen' };
  }
  return { key: 'ready', text: 'Noch nicht gespielt', cta: 'Quiz starten' };
}

function testBanner(ctx) {
  if (!ctx.testMode) return '';
  return html`
    <aside class="test-banner" data-testid="test-banner">
      <p><strong>Testmodus:</strong> Hier wird nur geprobt, die echten Spielstände bleiben, wie sie sind.</p>
      <p class="test-banner__actions">
        <button type="button" class="test-banner__link" data-action="toggle-solutions" data-testid="toggle-solutions"
          aria-pressed="${ctx.showSolutions ? 'true' : 'false'}">${ctx.showSolutions ? 'Lösungen verbergen' : 'Lösungen zeigen'}</button>
        <a class="test-banner__link" href="#/verwalten">Spielstände</a>
        <a class="test-banner__link" href="${ctx.urls?.exitTest ?? './'}">Testmodus beenden</a>
      </p>
    </aside>`;
}

export function layout(content, ctx) {
  const { quiz, ui, wide = false, split = false, plain = false } = ctx;
  const toast = ui?.toast;
  return html`
    <a class="skip-link" href="#main" data-action="skip">Zum Inhalt springen</a>
    ${testBanner(ctx)}
    ${plain ? '' : html`
      <header class="topbar">
        <a class="brand" href="#/">${seal('日本')}<span class="brand__name">Japan-Quiz</span></a>
        <nav class="topbar__nav" aria-label="Hauptmenü">
          <a href="#/duell">Duell</a>
        </nav>
      </header>`}
    ${toast ? html`<div class="toast" role="status">${toast}</div>` : ''}
    <main id="main" class="main ${wide ? 'main--wide' : ''} ${split ? 'main--split' : ''}" tabindex="-1">${content}</main>
    <footer class="site-footer">
      <div class="site-footer__wave" aria-hidden="true"></div>
      <div class="site-footer__inner">
        <p class="site-footer__farewell"><span lang="ja">${FAREWELL.ja}</span> ${FAREWELL.romaji}! ${FAREWELL.de}</p>
        ${quiz.dedication ? html`<p class="site-footer__dedication">${quiz.dedication}</p>` : ''}
        <p>Ein Quiz zum Buch <cite>„${quiz.book.title}“</cite> von ${quiz.book.author}.</p>
        ${ctx.testMode ? '' : html`
          <p class="site-footer__tools">
            <a href="${ctx.urls?.test ?? '?test#/'}" data-testid="footer-test"><span lang="ja" aria-hidden="true">試</span> Testmodus</a>
            <span aria-hidden="true">·</span>
            <a href="#/verwalten" data-testid="footer-manage">Spielstände</a>
          </p>`}
      </div>
    </footer>`;
}

export function playerCrest(player, className = '') {
  return crest(player.crest ?? 'sakura', className);
}

export function maxPoints(quiz) {
  return maxScore(quiz);
}

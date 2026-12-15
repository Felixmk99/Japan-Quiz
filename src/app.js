// Verbindet Spiellogik und Oberfläche: Routing über den URL-Hash (#/…),
// Klicks und Eingaben, Speichern des Spielstands.
import { isResponseComplete } from './core/answers.js';
import {
  currentQuestion, finalSummary, nextQuestion, startQuiz, submitAnswer, useJoker,
} from './core/game.js';
import { decodeResult, encodeResult, quizFingerprint, shareUrl } from './core/share.js';
import { createState, importResult, resetPlayer, updatePlayer } from './core/state.js';
import { duelView } from './ui/views/duel.js';
import { homeView } from './ui/views/home.js';
import { manageView } from './ui/views/manage.js';
import { introView, resultView } from './ui/views/player.js';
import { quizView } from './ui/views/quiz.js';
import { playerById } from './ui/views/common.js';

const IMPORT_MESSAGES = {
  imported: (name) => `Das Ergebnis von ${name} ist angekommen!`,
  unchanged: (name) => `Das Ergebnis von ${name} ist schon da.`,
  'own-result': (name) => `${name} hat auf diesem Gerät selbst gespielt – dieses Ergebnis bleibt.`,
  mismatch: () => 'Dieses Ergebnis gehört zu anderen Fragen und kann nicht übernommen werden.',
  'unknown-player': () => 'Dieser Link ist leider ungültig.',
};

export function createApp({ root, quiz, store, win = window }) {
  let state = store.load(quiz);
  let ui = freshUi();
  let toastTimer = null;
  let lastRouteKey = null;

  function freshUi() {
    return {
      selection: null, text: '', canSubmit: false, pendingJoker: null, justAnswered: null,
      confirmReset: null, shareUrl: null, toast: null, focus: null,
    };
  }

  function commit(next) {
    state = next;
    store.save(state);
  }

  function parseRoute() {
    const parts = win.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    return { name: parts[0] ?? '', param: parts[1] ? decodeURIComponent(parts[1]) : null };
  }

  function redirect(hash) {
    win.location.replace(hash);
    return null;
  }

  function showToast(text) {
    ui.toast = text;
    win.clearTimeout(toastTimer);
    toastTimer = win.setTimeout(() => {
      ui.toast = null;
      root.querySelector('.toast')?.remove();
    }, 5000);
  }

  /** Wählt die passende Ansicht – oder leitet um, wenn sie gerade nicht passt. */
  function resolveView(route) {
    const ctx = { quiz, state, ui };
    if (route.name === '') return { view: homeView(ctx), title: quiz.title };
    if (route.name === 'duell') return { view: duelView(ctx), title: `Das große Duell – ${quiz.title}` };
    if (route.name === 'verwalten') return { view: manageView(ctx), title: `Spielstände – ${quiz.title}` };
    if (route.name === 'import') return handleImport(route.param);

    const player = playerById(quiz, route.param);
    if (!player) return redirect('#/');
    const record = state.players[player.id];
    if (route.name === 'spieler') {
      if (record.status === 'done') return redirect(`#/ergebnis/${player.id}`);
      return { view: introView(ctx, player), title: `${player.name} – ${quiz.title}` };
    }
    if (route.name === 'quiz') {
      if (record.status === 'done') return redirect(`#/ergebnis/${player.id}`);
      if (record.status !== 'playing') return redirect(`#/spieler/${player.id}`);
      return { view: quizView(ctx, player), title: `Frage ${record.index + 1} – ${player.name}` };
    }
    if (route.name === 'ergebnis') {
      if (!finalSummary(record, quiz)) return redirect(`#/spieler/${player.id}`);
      return { view: resultView(ctx, player), title: `Ergebnis ${player.name} – ${quiz.title}` };
    }
    return redirect('#/');
  }

  function handleImport(code) {
    const decoded = code ? decodeResult(code) : null;
    if (!decoded) {
      showToast(IMPORT_MESSAGES['unknown-player']());
      return redirect('#/duell');
    }
    const result = importResult(state, quiz, decoded);
    if (result.status === 'imported') commit(result.state);
    const name = playerById(quiz, decoded.playerId)?.name ?? '';
    showToast(IMPORT_MESSAGES[result.status](name));
    return redirect('#/duell');
  }

  function render() {
    const route = parseRoute();
    // Neuer Bildschirm (oder nächste Frage): flüchtige Eingaben vergessen.
    const routeKey = `${route.name}/${route.param}/${state.players[route.param]?.index ?? ''}`;
    const isNewScreen = routeKey !== lastRouteKey;
    if (isNewScreen && lastRouteKey !== null) {
      ui = { ...freshUi(), toast: ui.toast, focus: ui.focus };
    }
    lastRouteKey = routeKey;
    syncCanSubmit();

    const resolved = resolveView(route);
    if (!resolved) return; // Umleitung läuft, hashchange rendert gleich neu.

    root.innerHTML = resolved.view.value;
    win.document.title = resolved.title;
    root.dataset.screen = route.name || 'home';

    if (isNewScreen) {
      win.scrollTo(0, 0);
      focus(ui.focus ?? 'h1');
    } else if (ui.focus) {
      focus(ui.focus);
    }
    ui.focus = null;
  }

  function focus(selector) {
    const element = root.querySelector(selector);
    if (!element) return;
    element.focus({ preventScroll: selector === 'h1' });
    if (selector !== 'h1') element.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
  }

  // ─── Antworten ────────────────────────────────────────────────────────

  const routePlayer = () => playerById(quiz, parseRoute().param);

  function response(question) {
    if (question.type === 'single' || question.type === 'multiple') return ui.selection;
    return ui.text;
  }

  function syncCanSubmit() {
    const player = routePlayer();
    const question = player ? currentQuestion(state.players[player.id], quiz) : null;
    ui.canSubmit = Boolean(question && isResponseComplete(question, response(question)));
    const button = root.querySelector('[data-testid="submit"]');
    if (button) button.disabled = !ui.canSubmit;
  }

  function readSelection() {
    const player = routePlayer();
    const question = player && currentQuestion(state.players[player.id], quiz);
    if (!question) return;
    const checked = [...root.querySelectorAll('input[name="choice"]:checked')].map((input) => Number(input.value));
    ui.selection = question.type === 'multiple' ? checked : (checked[0] ?? null);
    syncCanSubmit();
  }

  function submit() {
    const player = routePlayer();
    if (!player) return;
    const record = state.players[player.id];
    const question = currentQuestion(record, quiz);
    if (!question) return;
    const result = submitAnswer(record, quiz, response(question));
    if (!result.outcome) return;
    commit(updatePlayer(state, player.id, result.progress));
    ui.pendingJoker = null;
    if (result.outcome === 'retry') {
      if (question.type === 'single') ui.selection = null;
      if (question.type === 'number') ui.text = '';
      ui.focus = '[data-testid="retry"]';
    } else {
      ui.justAnswered = question.id;
      ui.focus = '[data-testid="feedback"]';
    }
    render();
  }

  function next(playerId) {
    const record = state.players[playerId];
    const progress = nextQuestion(record, quiz);
    if (progress === record) return;
    commit(updatePlayer(state, playerId, progress));
    if (progress.status === 'done') {
      win.location.hash = `#/ergebnis/${playerId}`;
    } else {
      ui.focus = '.question__text';
      render();
    }
  }

  function confirmJoker() {
    const player = routePlayer();
    const jokerId = ui.pendingJoker;
    if (!player || !jokerId) return;
    const record = state.players[player.id];
    const progress = useJoker(record, quiz, player.id, jokerId);
    ui.pendingJoker = null;
    if (progress !== record) {
      commit(updatePlayer(state, player.id, progress));
      if (jokerId === 'katana') {
        const gone = progress.turn.eliminated;
        ui.selection = Array.isArray(ui.selection)
          ? ui.selection.filter((index) => !gone.includes(index))
          : gone.includes(ui.selection) ? null : ui.selection;
        ui.focus = 'input[name="choice"]:not(:disabled)';
      } else if (jokerId === 'omikuji') {
        ui.focus = '[data-testid="hint"]';
      } else {
        ui.focus = '[data-testid="daruma-armed"]';
      }
    }
    render();
  }

  async function share(playerId) {
    const player = playerById(quiz, playerId);
    const summary = finalSummary(state.players[playerId], quiz);
    if (!summary) return;
    const url = shareUrl(win.location.href, encodeResult(playerId, summary, quizFingerprint(quiz)));
    ui.shareUrl = url;
    ui.focus = '#share-url';
    render();
    const text = `${player.name} hat beim Japan-Quiz ${summary.score} von ${summary.maxScore} Punkten geholt! Öffne den Link, um das Ergebnis ins Duell zu übernehmen:`;
    try {
      if (win.navigator.share) {
        await win.navigator.share({ title: quiz.title, text, url });
        return;
      }
      await win.navigator.clipboard.writeText(url);
      showToast('Link kopiert – jetzt einfach per WhatsApp, SMS oder E-Mail verschicken.');
      render();
    } catch {
      // Teilen abgebrochen oder nicht erlaubt: Der Link steht trotzdem zum Kopieren da.
    }
  }

  // ─── Ereignisse ───────────────────────────────────────────────────────

  const actions = {
    start: (target) => {
      const id = target.dataset.player;
      commit(updatePlayer(state, id, startQuiz(state.players[id], quiz)));
      win.location.hash = `#/quiz/${id}`;
    },
    next: (target) => next(target.dataset.player),
    joker: (target) => {
      ui.pendingJoker = ui.pendingJoker === target.dataset.joker ? null : target.dataset.joker;
      ui.focus = ui.pendingJoker ? '[data-testid="joker-confirm-yes"]' : null;
      render();
    },
    'joker-confirm': confirmJoker,
    'joker-cancel': () => {
      ui.focus = `[data-joker="${ui.pendingJoker}"]`;
      ui.pendingJoker = null;
      render();
    },
    share: (target) => share(target.dataset.player),
    'select-all': (target) => target.select(),
    reset: (target) => {
      ui.confirmReset = target.dataset.target;
      ui.focus = '[data-testid="reset-confirm"]';
      render();
    },
    'reset-confirm': (target) => {
      const id = target.dataset.target;
      commit(id === 'all' ? createState(quiz) : resetPlayer(state, id));
      ui.confirmReset = null;
      showToast(id === 'all' ? 'Alle Spielstände wurden zurückgesetzt.' : `${playerById(quiz, id).name} kann neu starten.`);
      render();
    },
    'reset-cancel': () => {
      ui.confirmReset = null;
      render();
    },
    skip: (target, event) => {
      event.preventDefault();
      root.querySelector('#main')?.focus();
    },
  };

  root.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (!target || target.disabled) return;
    actions[target.dataset.action]?.(target, event);
  });

  root.addEventListener('change', (event) => {
    if (event.target.name === 'choice') readSelection();
  });

  root.addEventListener('input', (event) => {
    if (event.target.id === 'answer-input') {
      ui.text = event.target.value;
      syncCanSubmit();
    }
  });

  root.addEventListener('submit', (event) => {
    event.preventDefault();
    submit();
  });

  // Tastatur: 1–9 bzw. A–J wählen eine Antwort, Enter geht weiter.
  win.document.addEventListener('keydown', (event) => {
    if (parseRoute().name !== 'quiz' || event.altKey || event.ctrlKey || event.metaKey) return;
    const typing = event.target.matches?.('input[type="text"], textarea');
    if (event.key === 'Enter' && !typing) {
      const nextButton = root.querySelector('[data-testid="next"]');
      if (nextButton && !event.target.closest?.('button, a')) {
        event.preventDefault();
        nextButton.click();
      } else if (ui.canSubmit && !event.target.closest?.('button, a, input[type="text"]')) {
        event.preventDefault();
        submit();
      }
      return;
    }
    if (typing) return;
    const key = event.key.toUpperCase();
    const position = /^[1-9]$/.test(key) ? Number(key) - 1 : 'ABCDEFGHIJ'.indexOf(key);
    if (position < 0 || key.length !== 1) return;
    const input = root.querySelectorAll('input[name="choice"]')[position];
    if (input && !input.disabled) {
      event.preventDefault();
      input.click();
      input.focus();
    }
  });

  win.addEventListener('hashchange', render);
  render();

  return {
    get state() { return state; },
    render,
  };
}

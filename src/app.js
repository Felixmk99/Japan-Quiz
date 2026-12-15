// Verbindet Spiellogik und Oberfläche: Routing über den URL-Hash (#/…),
// Klicks und Eingaben, Speichern des Spielstands.
import { FACTS, FORTUNES, PHRASES } from './content/culture.js';
import { isResponseComplete, normalizeText } from './core/answers.js';
import { countdown } from './core/countdown.js';
import {
  currentQuestion, finalSummary, nextQuestion, startQuiz, submitAnswer, useJoker,
} from './core/game.js';
import { decodeResult, encodeResult, quizFingerprint, shareUrl } from './core/share.js';
import { decideDuel, revealKey } from './core/ranking.js';
import { createState, importResult, resetPlayer, updatePlayer } from './core/state.js';
import { DRUM_ROLL_MS, drumRoll } from './ui/taiko.js';
import { certificateView } from './ui/views/certificate.js';
import { duelView } from './ui/views/duel.js';
import { homeView } from './ui/views/home.js';
import { manageView } from './ui/views/manage.js';
import { introView, resultView } from './ui/views/player.js';
import { quizView } from './ui/views/quiz.js';
import { awaitingReveal, duelEntries, playerById } from './ui/views/common.js';

const IMPORT_MESSAGES = {
  imported: (name) => `Das Ergebnis von ${name} ist angekommen!`,
  unchanged: (name) => `Das Ergebnis von ${name} ist schon da.`,
  'own-result': (name) => `${name} hat auf diesem Gerät selbst gespielt, das Ergebnis ist schon da.`,
  mismatch: () => 'Dieses Ergebnis gehört zu anderen Fragen und kann nicht übernommen werden.',
  'unknown-player': () => 'Dieser Link ist leider ungültig.',
};

const DAY = 86400000;
const SYNC_EVERY_MS = 6000;
const COUNT_UP_MS = 1400;

/**
 * testMode: eigene Probe-Spielstände, Lösungen einblendbar (Adresse mit ?test).
 * now: liefert die aktuelle Zeit (in Tests austauschbar).
 * sync: Abgleich mit der Online-Datenbank (siehe core/sync.js) oder null = nur per Link.
 */
export function createApp({ root, quiz, store, win = window, testMode = false, now = () => new Date(), sync = null }) {
  let state = store.load(quiz);
  let savedText = store.read();
  let ui = freshUi();
  let toastTimer = null;
  let lastRouteKey = null;
  let showSolutions = false;
  let revealTimer = null;

  // Häppchen und Reisesatz wechseln jeden Tag von selbst.
  const day = Math.floor(now().getTime() / DAY);
  const culture = { fact: day % FACTS.length, phrase: (day * 7) % PHRASES.length, fortune: null, grumble: null };

  function freshUi() {
    return {
      selection: null, text: '', canSubmit: false, pendingJoker: null, justAnswered: null,
      confirmReset: null, pledge: false, toast: null, focus: null,
      drumming: false, justRevealed: false,
    };
  }

  const urls = {
    test: `${win.location.pathname}?test#/`,
    exitTest: `${win.location.pathname}#/`,
  };

  function resultCode(playerId) {
    const summary = finalSummary(state.players[playerId], quiz);
    return summary ? encodeResult(playerId, summary, quizFingerprint(quiz)) : null;
  }

  function shareLink(playerId) {
    const code = resultCode(playerId);
    return code ? shareUrl(win.location.href, code) : null;
  }

  function context() {
    return {
      quiz, state, ui, culture, testMode, showSolutions, urls, shareLink,
      now: now(),
      online: Boolean(sync),
      canShare: typeof win.navigator.share === 'function',
    };
  }

  function commit(next) {
    state = next;
    store.save(state);
    savedText = store.read();
  }

  /**
   * Hat ein anderer Tab auf diesem Gerät inzwischen gespeichert (z. B. weil der Link
   * zweimal geöffnet wurde), übernehmen wir dessen Stand – sonst würde dieser Tab
   * beim nächsten Speichern ein fertiges Ergebnis mit einem alten Stand überschreiben.
   */
  function reloadIfChanged() {
    const text = store.read();
    if (text === savedText) return;
    savedText = text;
    state = store.load(quiz);
    render();
  }

  // ─── Abgleich mit der Online-Datenbank ────────────────────────────────

  const bothDone = () => quiz.players.every((player) => finalSummary(state.players[player.id], quiz));
  let syncsRunning = 0;
  let syncQueue = Promise.resolve();

  /** Ein Code, den dieses Quiz übernehmen kann (richtiger Fragenkatalog) – oder null. */
  function usableCode(code, playerId) {
    const decoded = typeof code === 'string' ? decodeResult(code) : null;
    return decoded && decoded.fingerprint === quizFingerprint(quiz) && decoded.playerId === playerId ? decoded : null;
  }

  /**
   * Muss das eigene Ergebnis hoch? Ja, wenn online keins (Passendes) liegt oder ein älteres,
   * z. B. weil ohne Internet zurückgesetzt und neu gespielt wurde.
   * Ein neueres Ergebnis von einem anderen Gerät wird nie überschrieben.
   */
  function needsUpload(playerId, remoteCode) {
    const code = ownCode(playerId);
    if (!code || code === remoteCode) return null;
    const remote = usableCode(remoteCode, playerId);
    if (!remote) return code;
    const mine = decodeResult(code).summary.finishedAt ?? 0;
    return mine > (remote.summary.finishedAt ?? 0) ? code : null;
  }

  /** Eigenes, auf diesem Gerät erspieltes Ergebnis (nicht übernommen). */
  function ownCode(playerId) {
    return state.players[playerId].imported ? null : resultCode(playerId);
  }

  /**
   * Lädt eigene Ergebnisse hoch und übernimmt die vom anderen Handy.
   * finished: Wer gerade fertig geworden ist – dessen Ergebnis wird auf jeden Fall hochgeladen.
   * Sonst nur, wenn online keins oder ein älteres liegt (z. B. weil es ohne Internet beendet
   * wurde). So überschreiben sich zwei Geräte nie hin und her.
   */
  function syncNow(finished = null) {
    if (!sync || (syncsRunning > 0 && !finished)) return syncQueue;
    syncsRunning += 1;
    syncQueue = syncQueue
      .then(async () => {
        if (finished && ownCode(finished)) await sync.push(finished, ownCode(finished));
        const remote = await sync.pull();
        for (const player of quiz.players) {
          const code = needsUpload(player.id, remote[player.id]);
          if (code) await sync.push(player.id, code);
        }
        takeOver(remote);
      })
      .catch(() => {
        // Kein Internet o. Ä.: beim nächsten Mal klappt's – notfalls gibt es den Link.
      })
      .finally(() => {
        syncsRunning -= 1;
      });
    return syncQueue;
  }

  function takeOver(remote) {
    reloadIfChanged();
    const finishedBefore = bothDone();
    let next = state;
    const arrived = [];
    for (const player of quiz.players) {
      const decoded = remote[player.id] ? decodeResult(remote[player.id]) : null;
      // Wer hier gerade selbst spielt, wird nicht überschrieben.
      if (!decoded || decoded.playerId !== player.id || next.players[player.id].status === 'playing') continue;
      const result = importResult(next, quiz, decoded);
      if (result.status === 'imported') {
        next = result.state;
        arrived.push(player.name);
      }
    }
    if (!arrived.length) return;
    commit(next);
    const route = parseRoute().name;
    if (route === 'quiz') return; // nicht mitten in eine Frage hineinfunken
    const names = arrived.join(' und ');
    if (bothDone() && !finishedBefore) {
      showToast(`${names} ${arrived.length > 1 ? 'sind' : 'ist'} fertig. Zeit für die Siegerehrung!`);
      // Von der Startseite oder dem eigenen Ergebnis direkt zur Siegerehrung
      if (route === '' || route === 'ergebnis') {
        win.location.hash = '#/duell';
        return;
      }
    } else {
      showToast(`Das Ergebnis von ${names} ist angekommen.`);
    }
    render();
  }

  /** Solange das Duell noch offen ist, regelmäßig nachschauen (nur bei sichtbarer Seite). */
  function poll() {
    if (win.document.visibilityState === 'hidden' || parseRoute().name === 'quiz' || bothDone()) return;
    syncNow();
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
    const ctx = context();
    if (route.name === '') return { view: homeView(ctx), title: quiz.title };
    if (route.name === 'duell') return { view: duelView(ctx), title: `Das große Duell – ${quiz.title}` };
    if (route.name === 'verwalten') return { view: manageView(ctx), title: `Spielstände – ${quiz.title}` };
    if (route.name === 'urkunde') {
      // Erst nach der Siegerehrung, sonst wäre der Sieger vorab verraten.
      if (!decideDuel(duelEntries(quiz, state)).finished || awaitingReveal(quiz, state)) return redirect('#/duell');
      return { view: certificateView(ctx), title: `Urkunde – ${quiz.title}` };
    }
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
    const bothDone = quiz.players.every((player) => finalSummary(state.players[player.id], quiz));
    const ceremony = result.status === 'imported' && bothDone ? ' Ihr seid beide fertig. Zeit für die Siegerehrung!' : '';
    showToast(IMPORT_MESSAGES[result.status](name) + ceremony);
    return redirect('#/duell');
  }

  function render() {
    const route = parseRoute();
    // Neuer Bildschirm (oder nächste Frage): flüchtige Eingaben vergessen.
    const routeKey = `${route.name}/${route.param}/${state.players[route.param]?.index ?? ''}`;
    const isNewScreen = routeKey !== lastRouteKey;
    if (isNewScreen && lastRouteKey !== null) {
      ui = { ...freshUi(), toast: ui.toast, focus: ui.focus, drumming: ui.drumming };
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

  // ─── Siegerehrung ─────────────────────────────────────────────────────

  /** Trommelwirbel, dann Punkte hochzählen, Sieger und Preise zeigen. */
  function startReveal() {
    if (ui.drumming || !awaitingReveal(quiz, state)) return;
    if (win.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      finishReveal(false);
      return;
    }
    ui.drumming = true;
    ui.toast = null; // der Hinweis oben würde sonst die Punkte verdecken
    ui.focus = '#reveal-title';
    drumRoll(win, DRUM_ROLL_MS);
    revealTimer = win.setTimeout(() => finishReveal(true), DRUM_ROLL_MS);
    render();
  }

  function finishReveal(animate) {
    revealTimer = null;
    ui.drumming = false;
    const key = revealKey(duelEntries(quiz, state));
    if (key) commit({ ...state, revealed: key });
    const onDuel = parseRoute().name === 'duell';
    ui.justRevealed = animate && onDuel;
    render();
    ui.justRevealed = false;
    if (!onDuel) return;
    root.querySelector('#ceremony-title')?.focus({ preventScroll: true });
    // Erst die Punkte zeigen (sie zählen hoch), darunter folgt der Sieger.
    root.querySelector('.duel__board')?.scrollIntoView?.({ block: 'start', behavior: animate ? 'smooth' : 'auto' });
    if (animate) countUp();
  }

  function countUp() {
    const targets = [...root.querySelectorAll('[data-count]')];
    const start = win.performance.now();
    const step = (time) => {
      const progress = Math.min(1, Math.max(0, (time - start) / COUNT_UP_MS));
      const eased = 1 - (1 - progress) ** 3;
      for (const element of targets) element.textContent = String(Math.round(Number(element.dataset.count) * eased));
      if (progress < 1) win.requestAnimationFrame(step);
    };
    win.requestAnimationFrame(step);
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
    // Bei Zahlenfragen erklären, warum der Knopf nicht geht (z. B. bei „zwölf“ oder „3 oder 4“).
    const help = root.querySelector('[data-testid="number-help"]');
    if (help) help.hidden = ui.canSubmit || normalizeText(ui.text) === '';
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
      syncNow(playerId);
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

  function shareText(playerId) {
    const player = playerById(quiz, playerId);
    const summary = finalSummary(state.players[playerId], quiz);
    return `${player.name} hat beim Japan-Quiz ${summary.score} von ${summary.maxScore} Punkten geholt! Hier ist das Ergebnis fürs Duell:`;
  }

  async function share(playerId) {
    const url = shareLink(playerId);
    if (!url) return;
    try {
      await win.navigator.share({ title: quiz.title, text: shareText(playerId), url });
    } catch {
      // Teilen abgebrochen: Der Link steht trotzdem zum Kopieren da.
    }
  }

  async function copyLink(playerId) {
    const url = shareLink(playerId);
    if (!url) return;
    try {
      await win.navigator.clipboard.writeText(url);
      showToast('Link kopiert. Jetzt einfach per WhatsApp, SMS oder E-Mail verschicken.');
    } catch {
      showToast('Kopieren hat nicht geklappt. Bitte den Link unten markieren und kopieren.');
    }
    ui.focus = `[data-action="copy-link"][data-player="${playerId}"]`;
    render();
  }

  /** Bittet den Browser, den Spielstand nicht von selbst aufzuräumen. */
  function keepStorage() {
    const storage = win.navigator.storage;
    if (!storage?.persist) return;
    storage.persisted?.().then((persisted) => (persisted ? null : storage.persist())).catch(() => {});
  }

  /** Häppchen, Orakel & Co.: Zustand ändern, neu zeichnen, Fokus auf dem Knopf lassen. */
  function cultureAction(change, focusSelector) {
    change();
    ui.focus = focusSelector;
    render();
  }

  /** Aktualisiert jede Sekunde die Uhr auf der Startseite. */
  function tick() {
    const clockElement = root.querySelector('[data-testid="countdown"]');
    if (!clockElement) return;
    const cd = countdown(now(), { departureDate: quiz.departureDate, giftDate: quiz.giftDate, pages: quiz.book.pages });
    // Neuer Abschnitt oder neuer Tag (z. B. Mitternacht an Heiligabend): alles neu zeichnen.
    if (!cd || cd.phase !== clockElement.dataset.phase || String(cd.calendarDays) !== clockElement.dataset.days) {
      render();
      return;
    }
    for (const element of root.querySelectorAll('[data-unit]')) {
      const unit = element.dataset.unit;
      const value = String(cd[unit]).padStart(unit === 'days' ? 1 : 2, '0');
      if (element.textContent !== value) element.textContent = value;
    }
  }

  // ─── Ereignisse ───────────────────────────────────────────────────────

  const actions = {
    start: (target) => {
      if (!ui.pledge) return;
      const id = target.dataset.player;
      commit(updatePlayer(state, id, startQuiz(state.players[id], quiz)));
      keepStorage();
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
    'copy-link': (target) => copyLink(target.dataset.player),
    fact: () => cultureAction(() => { culture.fact += 1; }, '[data-testid="fact-next"]'),
    phrase: () => cultureAction(() => { culture.phrase += 1; }, '[data-testid="phrase-next"]'),
    'omikuji-draw': () => cultureAction(() => {
      let next;
      do next = Math.floor(Math.random() * FORTUNES.length);
      while (next === culture.fortune && FORTUNES.length > 1);
      culture.fortune = next;
    }, '[data-testid="omikuji-draw"]'),
    namahage: () => cultureAction(() => {
      culture.grumble = culture.grumble === null ? 0 : culture.grumble + 1;
    }, '[data-testid="namahage"]'),
    'to-countdown': () => {
      const band = root.querySelector('[data-testid="countdown"]');
      band?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      band?.querySelector('[data-testid="namahage"]')?.focus({ preventScroll: true });
    },
    'toggle-solutions': () => {
      showSolutions = !showSolutions;
      ui.focus = '[data-testid="toggle-solutions"]';
      render();
    },
    reveal: startReveal,
    print: () => win.print(),
    'select-all': (target) => target.select(),
    reset: (target) => {
      ui.confirmReset = target.dataset.target;
      ui.focus = '[data-testid="reset-confirm"]';
      render();
    },
    'reset-confirm': (target) => {
      const id = target.dataset.target;
      commit(id === 'all' ? createState(quiz) : resetPlayer(state, id));
      // Auch online löschen, sonst käme das alte Ergebnis beim nächsten Abgleich zurück.
      sync?.remove(id === 'all' ? quiz.players.map((player) => player.id) : [id]).catch(() => {});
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
    if (event.target.name === 'pledge') {
      ui.pledge = event.target.checked;
      const start = root.querySelector('[data-testid="start"]');
      if (start) start.disabled = !ui.pledge;
    }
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
  win.addEventListener('storage', (event) => {
    if (event.key === null || event.key === store.key) reloadIfChanged();
  });
  win.addEventListener('pageshow', () => {
    reloadIfChanged();
    poll();
  });
  win.document.addEventListener('visibilitychange', () => {
    if (win.document.visibilityState !== 'visible') return;
    reloadIfChanged();
    poll();
  });
  const timer = win.setInterval(tick, 1000);
  const syncTimer = sync ? win.setInterval(poll, SYNC_EVERY_MS) : null;
  render();
  if (sync) syncNow();

  return {
    get state() { return state; },
    render,
    sync: syncNow,
    destroy: () => {
      win.clearInterval(timer);
      if (revealTimer) win.clearTimeout(revealTimer);
      if (syncTimer) win.clearInterval(syncTimer);
    },
  };
}

import { RANK_LORE } from '../../content/culture.js';
import { GOAL, START, STATIONS } from '../../content/tokaido.js';
import { chapterBreak, enabledJokers, estimatedMinutes, finalSummary, resumeIndex } from '../../core/game.js';
import { JOKERS } from '../../core/jokers.js';
import { rankFor } from '../../core/ranking.js';
import { jokerIcon, seal } from '../art.js';
import { html, raw } from '../html.js';
import {
  formatDuration, layout, maxPoints, otherPlayer, playerCrest, scoresSecret,
} from './common.js';

// Spielzeit zählt ohne Pausen. Mehr als das stammt aus sehr alten Spielständen ohne Pausenzählung.
const SIX_HOURS = 6 * 60 * 60 * 1000;

export function introView(ctx, player) {
  const { quiz, state, ui } = ctx;
  const record = state.players[player.id];
  const playing = record.status === 'playing';
  // Online wird gerade nachgeschaut, ob schon auf einem anderen Gerät gespielt wurde.
  const lookingUp = ui.lookingUp === player.id;
  const jokers = enabledJokers(quiz);
  const upcoming = playing ? resumeIndex(record, quiz) : 0;
  const chapter = playing ? quiz.questions[upcoming]?.category : null;
  const pauses = quiz.questions.some((_, index) => chapterBreak(quiz, index));
  const duration = `Für alle ${quiz.questions.length} Fragen brauchst du etwa ${estimatedMinutes(quiz)} Minuten.${pauses
    ? ' Teil sie dir ruhig auf mehrere Abende auf, nach jedem Kapitel sagt dir das Quiz Bescheid.' : ''}`;
  return layout(html`
    <section class="card intro" aria-labelledby="intro-title">
      <div class="intro__crest">${playerCrest(player, 'crest--large')}</div>
      <p class="eyebrow"><span lang="ja">こんにちは</span> · Konnichiwa</p>
      <h1 id="intro-title" class="display" tabindex="-1">Hallo ${player.name}!</h1>
      <p class="lead" role="status" data-testid="intro-lead">
        ${playing
          ? `Okaeri! Schön, dass du wieder da bist. Weiter geht’s mit Frage ${upcoming + 1} von ${quiz.questions.length}${chapter ? `, im Kapitel „${chapter}“` : ''}.`
          : lookingUp
            ? 'Moment, ich schau kurz nach, ob du schon auf einem anderen Gerät angefangen hast …'
            : 'Du hast das Buch gelesen? Dann zeig, was hängen geblieben ist!'}
      </p>

      <p class="intro__road" data-testid="intro-road"><strong>Dein Weg:</strong> die ${STATIONS.length} Stationen des
        <span lang="ja">東海道</span> Tokaido, der alten Straße von ${START.name} nach ${GOAL.name}, die Hiroshige berühmt gemacht hat.
        ${quiz.questions.length === STATIONS.length ? 'Jede Frage bringt dich eine Station weiter.' : 'Mit jeder Frage kommst du ein Stück weiter.'}</p>

      <ul class="facts">
        <li><strong>${quiz.questions.length}</strong> Fragen</li>
        <li><strong>${maxPoints(quiz)}</strong> Punkte möglich</li>
        <li><strong>${jokers.length}</strong> Joker</li>
      </ul>

      <div class="intro__how">
        ${jokers.length ? html`
          <div class="intro__jokers">
            <h2 class="subheading">Deine Joker (jeder nur einmal)</h2>
            <ul class="joker-list">
              ${jokers.map((id) => html`
                <li class="joker-list__item ${record.jokers[id] ? 'is-used' : ''}">
                  ${jokerIcon(id)}
                  <span><strong>${JOKERS[id].name}</strong> <span class="joker-list__tag">${JOKERS[id].tagline}</span><br>
                  ${JOKERS[id].description}${record.jokers[id] ? ' (schon verbraucht)' : ''}
                  <span class="joker-list__lore">${JOKERS[id].lore}</span></span>
                </li>`)}
            </ul>
          </div>` : ''}

        <div class="intro__rules">
          <h2 class="subheading">So geht’s</h2>
          <ol class="rules">
            <li>Jede Frage kannst du nur einmal beantworten. Also lieber kurz überlegen, bevor du deine Antwort einloggst.</li>
            <li>Bei manchen Fragen sind mehrere Antworten richtig. Dann gibt es auch Teilpunkte, aber falsche Kreuze kosten etwas. Bei anderen tippst du eine Zahl oder ein Wort ein, kleine Tippfehler sind egal.</li>
            <li>Das Buch bleibt zu, Google auch. Und wer nicht dran ist, schaut nicht zu!</li>
            <li>${duration} ${ctx.online
              ? `Du kannst jederzeit Pause machen, dein Fortschritt wird gespeichert. Weiterspielen geht auch auf einem anderen Gerät: Seite öffnen, „${player.name}“ antippen, weiter geht’s.`
              : 'Du kannst jederzeit Pause machen. Dein Fortschritt bleibt auf diesem Gerät gespeichert.'}</li>
          </ol>
        </div>
      </div>

      ${playing ? '' : html`
        <label class="pledge">
          <input type="checkbox" name="pledge" data-testid="pledge" ${raw(ui.pledge ? 'checked' : '')}>
          ${seal('誓')}
          <span><strong>Ehrenwort:</strong> Ich bin wirklich ${player.name}, habe das Buch gelesen, und während des Quiz bleiben Buch und Internet zu.</span>
        </label>`}

      <div class="intro__actions">
        ${playing
          ? html`<a class="button button--primary button--large" href="#/quiz/${player.id}" data-action="continue-quiz" data-player="${player.id}"
              data-testid="continue">Weiter mit Frage ${upcoming + 1}</a>`
          : html`<button class="button button--primary button--large" type="button" data-action="start" data-player="${player.id}" data-testid="start"
              ${raw(ui.pledge && !lookingUp ? '' : 'disabled')}>
              Quiz starten <span lang="ja" class="button__ja">はじめ!</span>
            </button>`}
        <a class="button button--ghost" href="#/">Zurück</a>
      </div>
    </section>
  `, { ...ctx, split: true });
}

/** Text zum Link: ohne Punkte, die verrät erst die Siegerehrung. */
export function shareMessage(name) {
  return `${name} ist mit dem Japan-Quiz fertig! Die Punkte gibt’s erst bei der Siegerehrung. Hier ist das Ergebnis fürs Duell:`;
}

export function shareBox(ctx, player) {
  const { quiz } = ctx;
  const other = otherPlayer(quiz, player.id);
  const summary = finalSummary(ctx.state.players[player.id], quiz);
  const url = ctx.shareLink?.(player.id);
  if (!summary || !url) return '';
  const message = shareMessage(player.name);
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`${message} ${url}`)}`;
  const otherRecord = ctx.state.players[other.id];
  let intro;
  if (otherRecord.imported) {
    intro = `${other.name} hat das Ergebnis schon geschickt. Schick deins zurück, dann gibt es die Siegerehrung auch auf dem Handy von ${other.name}.`;
  } else if (otherRecord.status === 'done') {
    intro = 'Ihr habt beide auf diesem Gerät gespielt, die Siegerehrung ist also schon da. Den Link braucht ihr nur noch als Sicherung.';
  } else if (ctx.online) {
    intro = `Spielt ${other.name} auf einem anderen Handy? Die Ergebnisse werden automatisch übers Internet abgeglichen. Sobald ihr beide fertig seid, kommt auf beiden Handys die Siegerehrung. Falls das mal nicht klappt, zum Beispiel ohne Internet, schickt euch einfach diesen Link.`;
  } else {
    intro = `Spielt ${other.name} auf einem anderen Handy? Dann schickt euch gegenseitig eure Ergebnis-Links. Jedes Handy, das beide Ergebnisse kennt, zeigt die Siegerehrung. Die einzelnen Antworten bleiben dabei geheim.`;
  }
  return html`
    <section class="card share" aria-labelledby="share-title-${player.id}">
      <h2 id="share-title-${player.id}" class="subheading">Ergebnis von ${player.name} verschicken</h2>
      <p data-testid="share-intro">${intro}</p>
      <p class="share__tip"><strong>Tipp:</strong> Schickt den Link am besten gleich in den Familienchat, dort ist er sicher aufgehoben. Falls der Browser mal aufräumt, einfach den eigenen Link wieder öffnen, dann ist das Ergebnis wieder da.</p>
      <div class="share__actions">
        <a class="button button--whatsapp" href="${whatsapp}" target="_blank" rel="noopener" data-testid="share-whatsapp">Per WhatsApp senden</a>
        <button class="button button--secondary" type="button" data-action="copy-link" data-player="${player.id}" data-testid="share-copy">Link kopieren</button>
        ${ctx.canShare ? html`<button class="button button--ghost" type="button" data-action="share" data-player="${player.id}" data-testid="share">Teilen …</button>` : ''}
      </div>
      <label class="share__label" for="share-url-${player.id}">Der Link zum Ergebnis:</label>
      <input id="share-url-${player.id}" class="share__url" type="text" readonly value="${url}" data-action="select-all" data-testid="share-url">
    </section>`;
}

/** Soll im Duell ein Teilen-Kasten erscheinen? (Nur wenn der andere hier noch nicht selbst gespielt hat.) */
export function needsShare(ctx, player) {
  const record = ctx.state.players[player.id];
  const otherRecord = ctx.state.players[otherPlayer(ctx.quiz, player.id).id];
  return !record.imported && (otherRecord.status !== 'done' || otherRecord.imported);
}

function resultActions(ctx, other, otherDone) {
  return html`
    <div class="result__actions">
      ${otherDone
        ? html`<a class="button button--primary button--large" href="#/duell" data-testid="to-duel">Ihr seid beide fertig. Zur Siegerehrung!</a>`
        : html`
          <p class="result__next" data-testid="result-next">Jetzt fehlt nur noch ${other.name}. Sobald ihr beide fertig seid${ctx.online ? ', egal auf welchem Handy,' : ''} gibt’s die Siegerehrung mit Hauptpreis und Trostpreis.</p>
          <a class="button button--primary button--large" href="#/">Jetzt ist ${other.name} dran!</a>`}
    </div>`;
}

/**
 * Das Ergebnis, solange die Punkte noch geheim sind (siehe scoresSecret): Wer gerade fertig
 * geworden ist, sieht es sofort. Später, etwa über die Karte auf der Startseite, erst auf Knopfdruck,
 * damit der andere nicht zufällig mitliest.
 */
/** Am Ende des Tokaido: angekommen in Kyoto. */
function arrival() {
  return html`
    <p class="arrival" data-testid="arrival">${seal(GOAL.ja.slice(0, 1))}
      <span><strong>Angekommen in ${GOAL.name}!</strong> Alle ${STATIONS.length} Stationen des Tokaido sind geschafft.</span></p>`;
}

function secretResultView(ctx, player, other, otherDone) {
  return layout(html`
    <section class="result" aria-labelledby="result-title">
      <div class="card result__card" data-testid="secret-result">
        <p class="eyebrow"><span lang="ja">秘密</span> · Himitsu, pssst!</p>
        <h1 id="result-title" class="display" tabindex="-1">${player.name} ist fertig!</h1>
        ${arrival()}
        <div class="score-stamp score-stamp--secret" data-testid="final-score">
          <span class="score-stamp__value">?</span>
          <span class="score-stamp__label">Punkte</span>
        </div>
        <p class="result__secret">${otherDone
          ? 'Ihr seid beide fertig! Wer gewonnen hat, verrät gleich die Siegerehrung.'
          : 'Die Punkte bleiben geheim, bis ihr beide fertig seid. Erst die Siegerehrung verrät, wer gewonnen hat.'}</p>
        <p class="result__peek">
          <button type="button" class="button button--secondary" data-action="show-result" data-player="${player.id}" data-testid="show-result">Ich bin ${player.name}, zeig mir meine Punkte</button>
          <span>${other.name}, kurz wegschauen!</span>
        </p>
        ${resultActions(ctx, other, otherDone)}
      </div>
    </section>
  `, ctx);
}

export function resultView(ctx, player) {
  const { quiz, state } = ctx;
  const record = state.players[player.id];
  const other = otherPlayer(quiz, player.id);
  const otherDone = state.players[other.id].status === 'done';
  if (scoresSecret(quiz, state) && ctx.ownResult !== player.id) return secretResultView(ctx, player, other, otherDone);
  const summary = finalSummary(record, quiz);
  const rank = rankFor(summary.score, summary.maxScore);
  const duration = summary.durationMs < SIX_HOURS ? formatDuration(summary.durationMs) : null;
  return layout(html`
    <section class="result" aria-labelledby="result-title">
      <div class="card result__card">
        <p class="eyebrow"><span lang="ja">お疲れ様</span> · Otsukaresama!</p>
        <h1 id="result-title" class="display" tabindex="-1">${record.imported ? `Das Ergebnis von ${player.name}` : `Geschafft, ${player.name}!`}</h1>
        ${arrival()}
        <div class="score-stamp" data-testid="final-score">
          <span class="score-stamp__value">${summary.score}</span>
          <span class="score-stamp__label">von ${summary.maxScore} Punkten</span>
        </div>
        <ul class="stats">
          <li><strong>${summary.correctCount}</strong> von ${summary.total} richtig</li>
          ${summary.partialCount ? html`<li><strong>${summary.partialCount}</strong> teilweise</li>` : ''}
          <li><strong>${summary.jokersUsed}</strong> Joker eingesetzt</li>
          ${duration ? html`<li>in <strong>${duration}</strong></li>` : ''}
        </ul>
        <div class="rank" data-testid="rank">
          ${seal(rank.kanji, 'seal--large')}
          <div>
            <p class="rank__label">${record.imported ? 'Titel' : 'Dein Titel'}: <span lang="ja-Latn">${rank.reading}</span></p>
            <h2 class="rank__title">${rank.title}</h2>
            <p class="rank__text">${rank.text}</p>
            ${RANK_LORE[rank.reading] ? html`<p class="rank__lore">${RANK_LORE[rank.reading]}</p>` : ''}
          </div>
        </div>
        ${resultActions(ctx, other, otherDone)}
      </div>
      ${record.imported ? '' : shareBox(ctx, player)}
    </section>
  `, ctx);
}

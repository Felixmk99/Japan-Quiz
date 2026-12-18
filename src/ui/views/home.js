import { FACTS, FORTUNES, NAMAHAGE, PHRASES, fill } from '../../content/culture.js';
import { countdown, shortDate } from '../../core/countdown.js';
import { decideDuel } from '../../core/ranking.js';
import { jokerIcon, namahage, torii, waveHero } from '../art.js';
import { html } from '../html.js';
import {
  awaitingReveal, layout, playerCrest, playerStatus, scoresSecret,
} from './common.js';

const TORII_COUNT = 12;

/**
 * ceremony: Beide sind fertig, die Siegerehrung ist aber noch nicht enthüllt.
 * secret: Die Punkte bleiben noch geheim (siehe scoresSecret).
 */
function scrollCard(quiz, player, record, ceremony, secret) {
  const status = ceremony
    ? { key: 'done', text: 'Fertig · Die Siegerehrung wartet', cta: 'Zur Siegerehrung' }
    : playerStatus(quiz, record, { secret });
  return html`
    <a class="scroll" href="${ceremony ? '#/duell' : `#/spieler/${player.id}`}" data-status="${status.key}" data-testid="player-${player.id}">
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

function duelTeaser(summaries, ceremony) {
  const duel = decideDuel(summaries);
  let text;
  if (ceremony) {
    text = 'Ihr seid beide fertig! Wer hat gewonnen? Auf zur Siegerehrung mit Trommelwirbel.';
  } else if (duel.finished) {
    text = duel.tie
      ? 'Unentschieden! Schaut euch an, wer welche Frage wusste.'
      : `${duel.winner.name} hat gewonnen. Die Trophäe wartet!`;
  } else if (duel.waitingFor.length === 2) {
    text = 'Sobald ihr beide fertig seid, wird hier die Siegerin oder der Sieger gekürt.';
  } else {
    const done = summaries.find((entry) => entry.summary);
    text = `${done.name} hat vorgelegt! Die Punkte bleiben geheim, bis auch ${duel.waitingFor[0].name} fertig ist.`;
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

// ─── Countdown mit Namahage ─────────────────────────────────────────────

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

const isDay = (date, month, day) => date.getMonth() === month - 1 && date.getDate() === day;

/** Was der Namahage gerade zu sagen hat. */
export function namahageSays(cd, bothDone, grumble = null) {
  if (grumble !== null) return NAMAHAGE.grumbles[grumble % NAMAHAGE.grumbles.length];
  const { lines } = NAMAHAGE;
  let key;
  if (bothDone) key = 'done';
  else if (cd.phase === 'over') key = 'over';
  else if (cd.phase === 'away') key = 'away';
  else if (cd.phase === 'today') key = 'today';
  else if (cd.beforeGift) key = 'beforeGift';
  else if (cd.readingDay === 1) key = 'giftDay';
  else if (isDay(cd.date, 12, 31) && cd.targetPage) key = 'newYearsEve';
  else if (isDay(cd.date, 1, 1)) key = 'newYear';
  else if (cd.calendarDays === 1) key = 'tomorrow';
  else if (cd.calendarDays <= 14) key = 'near';
  else if (cd.calendarDays <= 60 || !cd.pagesPerDay) key = 'mid';
  else key = 'far';
  return fill(lines[key], {
    days: Math.max(cd.days, 1),
    pages: cd.pagesPerDay ? plural(cd.pagesPerDay, 'Seite', 'Seiten').replace(/^(\d+)/, 'Nur $1') : '',
    date: cd.gift ? shortDate(cd.gift) : '',
    page: cd.targetPage ?? '',
  });
}

function clockUnit(unit, value, ja, label) {
  return html`
    <span class="clock__unit">
      <span class="clock__value" data-unit="${unit}">${String(value).padStart(unit === 'days' ? 1 : 2, '0')}</span>
      <span class="clock__label"><span class="clock__ja" lang="ja" aria-hidden="true">${ja}</span>${label}</span>
    </span>`;
}

function clock(cd) {
  if (cd.phase === 'today') return html`<p class="clock__message" data-testid="countdown-message">Heute ist Abflug!</p>`;
  if (cd.phase === 'away') return html`<p class="clock__message" data-testid="countdown-message">Ihr seid gerade in Japan!</p>`;
  if (cd.phase === 'over') return html`<p class="clock__message" data-testid="countdown-message">Gute Reise gehabt?</p>`;
  return html`
    <div class="clock" role="timer" aria-label="Noch ${plural(cd.days, 'Tag', 'Tage')} bis zum Abflug" data-testid="clock">
      ${clockUnit('days', cd.days, '日', 'Tage')}
      ${clockUnit('hours', cd.hours, '時', 'Std.')}
      ${clockUnit('minutes', cd.minutes, '分', 'Min.')}
      ${clockUnit('seconds', cd.seconds, '秒', 'Sek.')}
    </div>`;
}

/** Der Leseplan unter den Torii: vor Weihnachten das Pensum, danach wie weit man heute sein sollte. */
function readingPlan(pages, cd, bothDone) {
  if (cd.phase !== 'counting') return '';
  if (bothDone) return 'Buch gelesen, Quiz gemacht. Jetzt fehlt nur noch Japan!';
  if (!pages || !cd.pagesPerDay) return '';
  const perDay = plural(cd.pagesPerDay, 'Seite', 'Seiten');
  if (cd.readingDay === cd.readingDays) {
    return html`Letzter Lesetag! Heute geht’s bis <strong>Seite ${pages}</strong>, dann ist das Buch geschafft.`;
  }
  if (cd.readingDay > 1) {
    return html`Lesetag ${cd.readingDay} von ${cd.readingDays}: Mit ${perDay} am Tag
      seid ihr heute etwa auf <strong>Seite ${cd.targetPage}</strong>.`;
  }
  const start = cd.beforeGift ? `Ab dem ${shortDate(cd.gift)}: ` : cd.readingDay === 1 ? 'Ab heute: ' : '';
  return html`${start}${pages} Seiten ÷ ${plural(cd.readingDays, 'Tag', 'Tage')}
    = nur <strong>${perDay}</strong> am Tag.`;
}

function readingPath(quiz, cd, bothDone) {
  if (cd.progress === null) return '';
  const lit = Math.round(cd.progress * TORII_COUNT);
  const percent = Math.round(cd.progress * 100);
  const plan = readingPlan(quiz.book.pages, cd, bothDone);
  return html`
    <div class="reading-path">
      <ol class="torii-path" aria-label="Lesezeit: ${percent} % sind schon vorbei" data-testid="torii-path">
        ${Array.from({ length: TORII_COUNT }, (_, index) => html`<li class="torii-path__gate ${index < lit ? 'is-lit' : ''}">${torii()}</li>`)}
      </ol>
      <p class="torii-path__labels" aria-hidden="true">
        <span>${shortDate(cd.gift)} Buch</span><span>${shortDate(cd.departure)} Abflug</span>
      </p>
      ${plan ? html`<p class="reading-path__pages" data-testid="pages-per-day">${plan}</p>` : ''}
    </div>`;
}

// ただいま Tadaima sagt, wer heimkommt. Okaeri(nasai) antwortet der Namahage.
const COUNTDOWN_HEADINGS = {
  counting: { ja: '出発まで', de: 'Bis zum Abflug', title: 'Noch so lange habt ihr Zeit zum Lesen' },
  today: { ja: '出発', de: 'Abflug', title: 'Japan, wir kommen!' },
  away: { ja: 'いってらっしゃい', de: 'Itterasshai, gute Reise', title: 'Japan, wir sind da!' },
  over: { ja: 'ただいま', de: 'Tadaima, wieder da', title: 'Japan, wir waren da!' },
};

function countdownBand(ctx, bothDone) {
  const { quiz } = ctx;
  const cd = countdown(ctx.now, {
    departureDate: quiz.departureDate, returnDate: quiz.returnDate, giftDate: quiz.giftDate, pages: quiz.book.pages,
  });
  if (!cd) return '';
  const grumble = ctx.culture?.grumble ?? null;
  const heading = COUNTDOWN_HEADINGS[cd.phase];
  return html`
    <section class="countdown" aria-labelledby="countdown-title" data-testid="countdown" data-phase="${cd.phase}"
      data-days="${cd.calendarDays}">
      <div class="countdown__demon">
        <button type="button" class="namahage ${grumble !== null ? 'is-growling' : ''}" data-action="namahage"
          aria-label="Den Namahage anstupsen" data-testid="namahage">
          ${namahage()}
        </button>
        <div class="speech" role="status" data-testid="namahage-line">
          <p class="speech__call"><span lang="ja">${NAMAHAGE.call.ja}</span></p>
          <p class="speech__romaji">${NAMAHAGE.call.romaji} · ${NAMAHAGE.call.de}</p>
          <p class="speech__text">${namahageSays(cd, bothDone, grumble)}</p>
        </div>
      </div>
      <div class="countdown__clock">
        <p class="eyebrow"><span lang="ja">${heading.ja}</span> · ${heading.de}</p>
        <h2 id="countdown-title" class="countdown__title">${heading.title}</h2>
        ${clock(cd)}
        ${readingPath(quiz, cd, bothDone)}
      </div>
      <details class="countdown__about">
        <summary>Wer ist dieser Kerl?</summary>
        <p><strong lang="ja-Latn">Namahage</strong> <span lang="ja">なまはげ</span></p>
        <p>${NAMAHAGE.about}</p>
      </details>
    </section>`;
}

// ─── Japan zum Aufwärmen ────────────────────────────────────────────────

function cultureCorner(ctx) {
  const culture = ctx.culture ?? { fact: 0, phrase: 0, fortune: null };
  const fact = FACTS[culture.fact % FACTS.length];
  const phrase = PHRASES[culture.phrase % PHRASES.length];
  const fortune = culture.fortune === null ? null : FORTUNES[culture.fortune % FORTUNES.length];
  return html`
    <section class="culture" aria-labelledby="culture-title">
      <h2 id="culture-title" class="section-title"><span class="section-title__kanji" aria-hidden="true">和</span>Japan zum Aufwärmen</h2>
      <div class="culture__grid">
        <article class="card culture-card" data-testid="fact">
          <p class="culture-card__kicker"><span lang="ja">豆知識</span> Mame-chishiki · Bohnenwissen</p>
          <h3 class="culture-card__title">${fact.title}</h3>
          <p class="culture-card__text">${fact.text}</p>
          <button type="button" class="button button--ghost culture-card__button" data-action="fact" data-testid="fact-next">Noch ein Häppchen</button>
        </article>

        <article class="card culture-card culture-card--omikuji" data-testid="omikuji">
          <p class="culture-card__kicker"><span lang="ja">おみくじ</span> Omikuji · Reise-Orakel</p>
          ${fortune
            ? html`
              <div class="fortune ${fortune.reading === 'Kyo' ? 'fortune--bad' : ''}" data-testid="fortune">
                <span class="fortune__kanji" lang="ja">${fortune.kanji}</span>
                <div>
                  <h3 class="culture-card__title">${fortune.meaning} <span class="fortune__reading">${fortune.reading}</span></h3>
                  <p class="culture-card__text">${fortune.text}</p>
                </div>
              </div>`
            : html`
              <div class="fortune fortune--closed">
                ${jokerIcon('omikuji')}
                <p class="culture-card__text">Am Schrein schüttelt man eine Holzbox, bis ein Stäbchen herausfällt, und bekommt dazu einen Orakelzettel. Was sagt das Schicksal über eure Reise?</p>
              </div>`}
          <button type="button" class="button button--secondary culture-card__button" data-action="omikuji-draw" data-testid="omikuji-draw">
            ${fortune ? 'Nochmal ziehen' : 'Orakel ziehen'}
          </button>
        </article>

        <article class="card culture-card" data-testid="phrase">
          <p class="culture-card__kicker"><span lang="ja">言葉</span> Kotoba · Für die Reise</p>
          <p class="phrase__ja" lang="ja">${phrase.ja}</p>
          <h3 class="culture-card__title">${phrase.romaji}</h3>
          <p class="culture-card__text">${phrase.de}</p>
          <button type="button" class="button button--ghost culture-card__button" data-action="phrase" data-testid="phrase-next">Noch ein Satz</button>
        </article>
      </div>
    </section>`;
}

/** Neben der Welle: das Buch, um das es geht – als schief liegendes Cover. */
function bookCover(quiz) {
  const { book } = quiz;
  if (!book.cover) return '';
  return html`<img class="hero__cover" src="${book.cover}" width="300" height="473"
    alt="Buchcover: „${book.title}“ von ${book.author}" data-testid="hero-book">`;
}

/** Kleiner Hinweis ganz oben: Wie lange noch bis zum Abflug? (Die große Uhr kommt weiter unten.) */
function heroCountdown(ctx) {
  const { quiz } = ctx;
  const cd = countdown(ctx.now, { departureDate: quiz.departureDate, giftDate: quiz.giftDate });
  if (!cd || cd.phase === 'over' || cd.phase === 'away') return '';
  let text;
  if (cd.phase === 'today') text = html`<strong>Heute</strong> geht’s los nach Japan!`;
  else if (cd.calendarDays === 1) text = html`<strong>Morgen</strong> geht’s los nach Japan!`;
  else text = html`Noch <strong>${cd.days} ${cd.days === 1 ? 'Tag' : 'Tage'}</strong> bis zum Abflug`;
  return html`
    <button type="button" class="hero__chip" data-action="to-countdown" data-testid="hero-countdown">
      <span class="hero__chip-ja" lang="ja">出発まで</span>
      <span>${text}</span>
      <span aria-hidden="true">↓</span>
    </button>`;
}

export function homeView(ctx) {
  const { quiz, state } = ctx;
  const summaries = quiz.players.map((player) => ({
    ...player,
    summary: playerStatus(quiz, state.players[player.id]).summary ?? null,
  }));
  const bothDone = summaries.every((entry) => entry.summary);
  const ceremony = awaitingReveal(quiz, state);
  const secret = scoresSecret(quiz, state);
  return layout(html`
    <section class="hero" aria-labelledby="title">
      <div class="print">${waveHero()}</div>
      ${bookCover(quiz)}
      <div class="hero__text">
        <h1 id="title" class="display" tabindex="-1">${quiz.title}</h1>
        <p class="lead">${quiz.intro}</p>
        ${heroCountdown(ctx)}
      </div>
    </section>

    <section class="players" aria-labelledby="players-title">
      <h2 id="players-title" class="section-title"><span class="section-title__kanji" aria-hidden="true">誰</span>Wer spielt?</h2>
      <div class="scrolls">
        ${scrollCard(quiz, quiz.players[0], state.players[quiz.players[0].id], ceremony, secret)}
        <div class="scrolls__vs" aria-hidden="true"><span lang="ja">対</span>VS</div>
        ${scrollCard(quiz, quiz.players[1], state.players[quiz.players[1].id], ceremony, secret)}
      </div>
    </section>

    <section class="home-duel" aria-label="Duell">
      ${duelTeaser(summaries, ceremony)}
    </section>

    ${countdownBand(ctx, bothDone)}

    ${cultureCorner(ctx)}
  `, { ...ctx, wide: true, plain: true });
}

// Die Urkunde (表彰状, Hyoshojo) zum Ausdrucken. Erst nach der Siegerehrung erreichbar.
import { PRIZES, decideDuel, rankFor } from '../../core/ranking.js';
import { seal, trophy } from '../art.js';
import { html } from '../html.js';
import { duelEntries, layout, points } from './common.js';

const LONG_DATE = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });

/** Der Tag, an dem das Duell entschieden war: als der Zweite fertig wurde. */
function decidedOn(entries, now) {
  const times = entries.map((entry) => entry.summary.finishedAt).filter(Number.isFinite);
  return times.length ? new Date(Math.max(...times)) : now;
}

const isoDay = (date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()]
  .map((part, i) => String(part).padStart(i ? 2 : 4, '0')).join('-');

function wording(quiz, duel) {
  const book = html`zum Buch <cite>„${quiz.book.title}“</cite>`;
  if (duel.tie) {
    const [a, b] = duel.ranking;
    return {
      name: `${a.name} und ${b.name}`,
      summary: a.summary,
      prize: PRIZES.tie,
      text: html`Beim großen Japan-Quiz ${book} haben ${a.name} und ${b.name} beide ${points(a.summary.score)} von ${a.summary.maxScore} geholt, mit gleich vielen Jokern. Unentschieden! Dafür gibt es zwei Papierkraniche, in Japan ein Zeichen für Glück und lange Treue.`,
      tease: 'Wer von euch beiden in Japan zuerst die Stäbchen fallen lässt, muss das nächste Quiz schreiben.',
    };
  }
  const { winner, runnerUp } = duel;
  const how = duel.decidedBy === 'jokers'
    ? html`genauso viele Punkte geholt wie ${runnerUp.name} (${winner.summary.score} von ${winner.summary.maxScore}), aber weniger Joker gebraucht`
    : html`${points(winner.summary.score)} von ${winner.summary.maxScore} geholt`;
  return {
    name: winner.name,
    summary: winner.summary,
    prize: PRIZES.winner,
    text: html`Beim großen Japan-Quiz ${book} hat ${winner.name} ${how} und damit das Duell gegen ${runnerUp.name} gewonnen. Dafür gibt es den Goldenen Maneki-neko und ewigen Ruhm in der ganzen Familie.`,
    tease: `${runnerUp.name} bekommt als Trostpreis einen Daruma mit nur einem Auge und darf auf dem Flug nach Japan noch ein bisschen nachlesen.`,
  };
}

export function certificateView(ctx) {
  const { quiz, state } = ctx;
  const entries = duelEntries(quiz, state);
  const duel = decideDuel(entries);
  const words = wording(quiz, duel);
  const rank = rankFor(words.summary.score, words.summary.maxScore);
  const date = decidedOn(entries, ctx.now);

  return layout(html`
    <section class="urkunde-seite" aria-labelledby="urkunde-title">
      <div class="urkunde-tools">
        <button type="button" class="button button--primary" data-action="print" data-testid="print">Urkunde drucken</button>
        <a class="button button--ghost" href="#/duell">Zurück zum Duell</a>
        <p class="urkunde-tools__hint">Tipp: Im Druckfenster „Als PDF sichern“ wählen, dann lässt sie sich auch per WhatsApp verschicken.</p>
      </div>

      <div class="urkunde-blatt">
      <article class="urkunde" data-testid="certificate">
        <p class="urkunde__ja" lang="ja" aria-hidden="true">表彰状</p>
        <div class="urkunde__inhalt">
          <p class="urkunde__eyebrow"><span lang="ja-Latn">Hyoshojo</span> · Ehrenurkunde</p>
          <h1 id="urkunde-title" class="urkunde__titel" tabindex="-1">Urkunde</h1>
          <p class="urkunde__an">verliehen an</p>
          <p class="urkunde__name" data-testid="certificate-name">${words.name}</p>
          <p class="urkunde__rang">Titel: <span lang="ja" aria-hidden="true">${rank.kanji}</span> ${rank.title}</p>
          <p class="urkunde__text">${words.text}</p>
          <figure class="urkunde__preis">
            ${trophy(words.prize.kind)}
            <figcaption>${words.prize.name}</figcaption>
          </figure>
          <p class="urkunde__trost">${words.tease}</p>
          <footer class="urkunde__fuss">
            <p class="urkunde__datum">Gegeben am<br><time datetime="${isoDay(date)}">${LONG_DATE.format(date)}</time></p>
            <p class="urkunde__pruefer">${seal('認定', 'seal--large')}<span>Der Namahage<br><small>Oberster Prüfer des Japan-Quiz</small></span></p>
          </footer>
        </div>
      </article>
      </div>
    </section>
  `, { ...ctx, wide: true });
}

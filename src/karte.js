// Die Weihnachtskarte (karte.html): Welle einzeichnen und die Angaben aus dem
// Fragenkatalog übernehmen, damit Namen, Seitenzahl und Abflug immer stimmen.
import quiz from './content/quiz.js';
import { countdown, parseLocalDate, shortDate } from './core/countdown.js';
import { waveHero } from './ui/art.js';

// karte.html?druckerei: Fassung für eine Druckerei (A5 mit Beschnitt, siehe karte.css)
if (new URLSearchParams(window.location.search).has('druckerei')) document.body.classList.add('karte-seite--druckerei');

document.querySelector('[data-art="wave"]').innerHTML = waveHero().value;
document.querySelector('[data-quiz="duel"]').textContent = quiz.players.map((player) => player.name).join(' gegen ');

// Lesezeit ab der Bescherung bis zum Abflug
const gift = parseLocalDate(quiz.giftDate);
const cd = gift ? countdown(gift, { departureDate: quiz.departureDate, giftDate: quiz.giftDate, pages: quiz.book.pages }) : null;
if (cd?.pagesPerDay) {
  const perDay = `${cd.pagesPerDay} ${cd.pagesPerDay === 1 ? 'Seite' : 'Seiten'}`;
  document.querySelector('[data-quiz="reading"]').textContent = `${quiz.book.pages} Seiten bis zum Abflug am ${shortDate(cd.departure)}, das sind nur ${perDay} am Tag.`;
}

document.querySelector('[data-action="print"]').addEventListener('click', () => window.print());

await document.fonts.ready;
document.body.dataset.ready = 'true';

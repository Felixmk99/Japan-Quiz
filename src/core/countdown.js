// Countdown bis zum Abflug – als reine Funktionen, damit man sie testen kann.

const DAY = 86400000;

/**
 * Liest ein Datum wie '2027-04-01' als 0:00 Uhr Ortszeit (nicht UTC!).
 * Mit Uhrzeit geht auch: '2027-04-01T10:30'. Ungültige Angaben → null.
 */
export function parseLocalDate(value) {
  if (typeof value !== 'string') return null;
  const match = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?$/);
  if (!match) return null;
  const [year, month, day, hours = 0, minutes = 0] = match.slice(1).map((part) => (part === undefined ? undefined : Number(part)));
  const date = new Date(year, month - 1, day, hours ?? 0, minutes ?? 0);
  const valid = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    && (hours ?? 0) < 24 && (minutes ?? 0) < 60;
  return valid ? date : null;
}

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

/** Kalendertage zwischen zwei Zeitpunkten (Uhrzeit egal, Sommerzeit egal). */
export function calendarDaysBetween(from, to) {
  return Math.round((startOfDay(to) - startOfDay(from)) / DAY);
}

/** 1. April → "1.4." */
export function shortDate(date) {
  return `${date.getDate()}.${date.getMonth() + 1}.`;
}

/**
 * Alles, was die Startseite für den Countdown braucht – oder null ohne Abflugdatum.
 * phase: 'counting' (noch Tage hin) | 'today' (Abflugtag) | 'away' (in Japan, bis zum Tag vor
 * returnDate) | 'over' (wieder zu Hause; ohne returnDate gleich nach dem Abflugtag)
 * Leseplan: readingDays Tage à pagesPerDay Seiten; nach der Bescherung ist heute Lesetag
 * readingDay, und nach Plan ist man heute bis Seite targetPage gekommen.
 */
export function countdown(now, { departureDate, returnDate = null, giftDate = null, pages = null } = {}) {
  const departure = parseLocalDate(departureDate);
  if (!departure) return null;
  const gift = parseLocalDate(giftDate);
  const homecoming = parseLocalDate(returnDate);
  const calendarDays = calendarDaysBetween(now, departure);
  const away = homecoming && calendarDaysBetween(now, homecoming) > 0;
  const phase = calendarDays < 0 ? (away ? 'away' : 'over') : calendarDays === 0 ? 'today' : 'counting';

  const remaining = Math.max(0, departure - now);
  const totalSeconds = Math.floor(remaining / 1000);

  const hasSpan = gift && gift < departure;
  const beforeGift = Boolean(hasSpan && now < gift);
  const progress = hasSpan ? Math.min(1, Math.max(0, (now - gift) / (departure - gift))) : null;
  // Mit Bescherung gilt ein fester Leseplan von der Bescherung bis zum Abend vor dem Abflug.
  // Ohne Bescherung werden die Seiten auf die restlichen Tage verteilt.
  const readingDays = Math.max(0, calendarDaysBetween(hasSpan ? gift : now, departure));
  const pagesPerDay = pages && readingDays > 0 ? Math.ceil(pages / readingDays) : null;
  // Der wievielte Lesetag heute ist (1 = Bescherung) und bis zu welcher Seite man nach Plan heute kommt.
  const readingDay = hasSpan && !beforeGift && phase === 'counting' ? calendarDaysBetween(gift, now) + 1 : null;
  const targetPage = readingDay && pages ? Math.min(pages, Math.ceil((pages * readingDay) / readingDays)) : null;

  return {
    phase,
    date: startOfDay(now),
    departure,
    gift: hasSpan ? gift : null,
    beforeGift,
    calendarDays,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor(totalSeconds / 3600) % 24,
    minutes: Math.floor(totalSeconds / 60) % 60,
    seconds: totalSeconds % 60,
    progress,
    readingDays,
    pagesPerDay,
    readingDay,
    targetPage,
  };
}

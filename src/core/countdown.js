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
 * phase: 'counting' (noch Tage hin) | 'today' (Abflugtag) | 'over' (schon unterwegs)
 */
export function countdown(now, { departureDate, giftDate = null, pages = null } = {}) {
  const departure = parseLocalDate(departureDate);
  if (!departure) return null;
  const gift = parseLocalDate(giftDate);
  const calendarDays = calendarDaysBetween(now, departure);
  const phase = calendarDays < 0 ? 'over' : calendarDays === 0 ? 'today' : 'counting';

  const remaining = Math.max(0, departure - now);
  const totalSeconds = Math.floor(remaining / 1000);

  const hasSpan = gift && gift < departure;
  const progress = hasSpan ? Math.min(1, Math.max(0, (now - gift) / (departure - gift))) : null;
  const readingStart = hasSpan && now < gift ? gift : now;
  const readingDays = Math.max(0, calendarDaysBetween(readingStart, departure));
  const pagesPerDay = pages && readingDays > 0 ? Math.ceil(pages / readingDays) : null;

  return {
    phase,
    departure,
    gift: hasSpan ? gift : null,
    beforeGift: Boolean(hasSpan && now < gift),
    calendarDays,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor(totalSeconds / 3600) % 24,
    minutes: Math.floor(totalSeconds / 60) % 60,
    seconds: totalSeconds % 60,
    progress,
    readingDays,
    pagesPerDay,
  };
}

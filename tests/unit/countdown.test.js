import { describe, expect, it } from 'vitest';
import { calendarDaysBetween, countdown, parseLocalDate, shortDate } from '../../src/core/countdown.js';

const settings = { departureDate: '2027-04-01', giftDate: '2026-12-24', pages: 272 };

describe('parseLocalDate', () => {
  it('liest Datum (und optional Uhrzeit) als Ortszeit', () => {
    expect(parseLocalDate('2027-04-01')).toEqual(new Date(2027, 3, 1));
    expect(parseLocalDate('2027-04-01T10:30')).toEqual(new Date(2027, 3, 1, 10, 30));
  });

  it.each(['bald', '1.4.2027', '2027-02-30', '2027-04-01T25:00', null, 20270401])('lehnt %s ab', (value) => {
    expect(parseLocalDate(value)).toBeNull();
  });
});

describe('countdown', () => {
  it('gibt es nur mit Abflugdatum', () => {
    expect(countdown(new Date(), { departureDate: null })).toBeNull();
  });

  it('zählt Tage, Stunden, Minuten und Sekunden herunter', () => {
    const cd = countdown(new Date(2027, 2, 30, 21, 58, 30), settings);
    expect(cd).toMatchObject({ phase: 'counting', calendarDays: 2, days: 1, hours: 2, minutes: 1, seconds: 30 });
  });

  it('vor der Bescherung: noch kein Fortschritt, Seiten ab dem 24.12. gerechnet', () => {
    const cd = countdown(new Date(2026, 11, 15, 12), settings);
    expect(cd).toMatchObject({ beforeGift: true, progress: 0, readingDays: 98, pagesPerDay: 3, readingDay: null, targetPage: null });
  });

  it('an Heiligabend beginnt Lesetag 1', () => {
    const cd = countdown(new Date(2026, 11, 24, 18), settings);
    expect(cd).toMatchObject({ beforeGift: false, readingDays: 98, pagesPerDay: 3, readingDay: 1, targetPage: 3 });
  });

  it('nach der Bescherung bleibt der Plan gleich, nur die Zielseite wandert', () => {
    const cd = countdown(new Date(2027, 2, 21), settings);
    expect(cd.progress).toBeGreaterThan(0.85);
    expect(cd.progress).toBeLessThan(1);
    expect(cd).toMatchObject({ readingDays: 98, pagesPerDay: 3, readingDay: 88, targetPage: 245 });
    // Am Abend vor dem Abflug ist das Buch nach Plan geschafft.
    expect(countdown(new Date(2027, 2, 31, 22), settings)).toMatchObject({ readingDay: 98, targetPage: 272 });
  });

  it('am Abflugtag und danach', () => {
    expect(countdown(new Date(2027, 3, 1, 9), settings)).toMatchObject({ phase: 'today', progress: 1, days: 0, seconds: 0, readingDay: null });
    expect(countdown(new Date(2027, 3, 2), settings).phase).toBe('over');
  });

  it('mit Rückkehrdatum: erst unterwegs, am Rückkehrtag wieder zu Hause', () => {
    const trip = { ...settings, returnDate: '2027-04-18' };
    expect(countdown(new Date(2027, 3, 1, 9), trip).phase).toBe('today');
    expect(countdown(new Date(2027, 3, 2), trip).phase).toBe('away');
    expect(countdown(new Date(2027, 3, 17, 23), trip).phase).toBe('away');
    expect(countdown(new Date(2027, 3, 18, 8), trip).phase).toBe('over');
  });

  it('funktioniert auch ohne Bescherungsdatum und Seitenzahl', () => {
    const cd = countdown(new Date(2027, 2, 1), { departureDate: '2027-04-01' });
    expect(cd).toMatchObject({ phase: 'counting', progress: null, gift: null, pagesPerDay: null, readingDay: null });
    // Ohne Bescherung werden die Seiten auf die restlichen Tage verteilt.
    expect(countdown(new Date(2027, 2, 21), { departureDate: '2027-04-01', pages: 272 })).toMatchObject({ readingDays: 11, pagesPerDay: 25 });
  });

  it('Hilfsfunktionen', () => {
    expect(calendarDaysBetween(new Date(2027, 2, 31, 23, 59), new Date(2027, 3, 1, 0, 1))).toBe(1);
    expect(calendarDaysBetween(new Date(2027, 2, 27), new Date(2027, 2, 29))).toBe(2);
    expect(shortDate(new Date(2027, 3, 1))).toBe('1.4.');
  });
});

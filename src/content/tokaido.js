// 東海道 Tokaido: die alte Straße an der Küste entlang von Edo (heute Tokyo) nach Kyoto.
// Hiroshige hat ihre 53 Stationen um 1833 in Holzschnitten verewigt, und das Quiz hat genau
// 53 Fragen. Mit jeder Frage wandert das Wappen eine Station weiter, wie Mama und Papa im Mai.

export const START = { ja: '江戸', name: 'Edo' };
export const GOAL = { ja: '京都', name: 'Kyoto' };

/** Die 53 Stationen von Shinagawa bis Otsu, in Romaji ohne Längenstriche. */
export const STATIONS = [
  'Shinagawa', 'Kawasaki', 'Kanagawa', 'Hodogaya', 'Totsuka', 'Fujisawa', 'Hiratsuka', 'Oiso', 'Odawara', 'Hakone',
  'Mishima', 'Numazu', 'Hara', 'Yoshiwara', 'Kanbara', 'Yui', 'Okitsu', 'Ejiri', 'Fuchu', 'Mariko',
  'Okabe', 'Fujieda', 'Shimada', 'Kanaya', 'Nissaka', 'Kakegawa', 'Fukuroi', 'Mitsuke', 'Hamamatsu', 'Maisaka',
  'Arai', 'Shirasuka', 'Futagawa', 'Yoshida', 'Goyu', 'Akasaka', 'Fujikawa', 'Okazaki', 'Chiryu', 'Narumi',
  'Miya', 'Kuwana', 'Yokkaichi', 'Ishiyakushi', 'Shono', 'Kameyama', 'Seki', 'Sakashita', 'Tsuchiyama', 'Minakuchi',
  'Ishibe', 'Kusatsu', 'Otsu',
];

/** Kleine Grüße an Stationen, die auch auf der echten Reise liegen. */
export const NOTES = {
  Hakone: 'Hier seid ihr am 18. Mai!',
};

/**
 * Die Station zur Frage `index` (ab 0). Bei 53 Fragen ist jede Frage genau eine Station,
 * sonst verteilen sich die Fragen gleichmäßig über den Weg (Beispiel- und Testkataloge).
 */
export function stationFor(quiz, index) {
  const total = quiz.questions.length;
  const last = STATIONS.length - 1;
  const step = total === STATIONS.length ? index : total > 1 ? Math.round((index * last) / (total - 1)) : 0;
  const at = Math.min(Math.max(step, 0), last);
  const name = STATIONS[at];
  return { number: at + 1, name, note: NOTES[name] ?? null };
}

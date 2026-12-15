// Titel nach Punktzahl und der Ausgang des Duells.

export const RANKS = [
  {
    min: 100,
    kanji: '名人',
    reading: 'Meijin',
    title: 'Großmeister',
    text: 'Alles richtig! Du könntest das Buch selbst geschrieben haben.',
  },
  {
    min: 85,
    kanji: '将軍',
    reading: 'Shogun',
    title: 'Shogun',
    text: 'Du regierst über das Japan-Wissen, das ganze Land liegt dir zu Füßen.',
  },
  {
    min: 70,
    kanji: '侍',
    reading: 'Samurai',
    title: 'Samurai',
    text: 'Treu, tapfer und gut belesen. Japan kann kommen.',
  },
  {
    min: 50,
    kanji: '浪人',
    reading: 'Ronin',
    title: 'Ronin',
    text: 'Ein wandernder Krieger: ordentlich, aber da geht noch was.',
  },
  {
    min: 30,
    kanji: '見習',
    reading: 'Minarai',
    title: 'Teehaus-Lehrling',
    text: 'Die Grundlagen sitzen, nur der Tee ist noch lauwarm.',
  },
  {
    min: 0,
    kanji: '観光客',
    reading: 'Kankokyaku',
    title: 'Tourist mit Selfie-Stick',
    text: 'Hast du das Buch etwa als Untersetzer benutzt?',
  },
];

export function percent(score, max) {
  return max > 0 ? Math.round((score / max) * 100) : 0;
}

export function rankFor(score, max) {
  const value = max > 0 ? (score / max) * 100 : 0;
  return RANKS.find((rank) => value >= rank.min) ?? RANKS.at(-1);
}

export const PRIZES = {
  winner: {
    kind: 'maneki',
    name: 'Der Goldene Maneki-neko',
    text: 'Die goldene Glückskatze winkt dir zu und bringt dir Glück für die ganze Reise.',
  },
  runnerUp: {
    kind: 'daruma',
    name: 'Ein Daruma mit nur einem Auge',
    text: 'Das zweite Auge darfst du ausmalen, wenn du in Japan alles richtig machst.',
  },
  tie: {
    kind: 'cranes',
    name: 'Zwei Papierkraniche',
    text: 'Unentschieden! Kraniche stehen in Japan für Glück und lange Treue. Ihr seid eben ein unschlagbares Team.',
  },
};

/**
 * Entscheidet das Duell. entries: [{ id, name, summary | null }]
 * Wer mehr Punkte hat, gewinnt. Bei Gleichstand gewinnt, wer weniger Joker gebraucht hat.
 */
export function decideDuel(entries) {
  if (entries.length < 2 || entries.some((entry) => !entry.summary)) {
    return { finished: false, waitingFor: entries.filter((entry) => !entry.summary) };
  }
  const sorted = [...entries].sort(
    (a, b) => b.summary.score - a.summary.score || a.summary.jokersUsed - b.summary.jokersUsed,
  );
  const [first, second] = sorted;
  if (first.summary.score === second.summary.score && first.summary.jokersUsed === second.summary.jokersUsed) {
    return { finished: true, tie: true, ranking: sorted };
  }
  return {
    finished: true,
    tie: false,
    winner: first,
    runnerUp: second,
    ranking: sorted,
    decidedBy: first.summary.score === second.summary.score ? 'jokers' : 'points',
    margin: first.summary.score - second.summary.score,
  };
}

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

/**
 * Schlüssel für „schon enthüllt?“: aus beiden Ergebnissen gebildet.
 * Ändert sich eins (z. B. weil jemand neu gespielt hat), gibt es eine neue Enthüllung.
 */
export function revealKey(entries) {
  if (entries.length < 2 || entries.some((entry) => !entry.summary)) return null;
  return entries
    .map(({ id, summary }) => `${id}:${summary.score}:${summary.jokersUsed}:${summary.finishedAt ?? '-'}`)
    .join('|');
}

/**
 * Wer wusste was? entries: genau zwei Spieler mit summary (siehe decideDuel).
 * Gezählt wird nur „voll richtig“.
 * together: wie viele Fragen beide, nur A, nur B oder keiner wusste
 * categories: je Thema (question.category) richtig pro Spieler
 * specialty: je Spieler das Thema mit dem größten Vorsprung vor dem anderen (oder null)
 */
export function duelStats(quiz, entries) {
  const [a, b] = entries.map((entry) => entry.summary.perQuestion.map((mark) => mark === 'correct'));
  const together = { both: 0, only: [0, 0], none: 0, noneQuestions: [] };
  const categories = new Map();
  quiz.questions.forEach((question, index) => {
    const knew = [Boolean(a[index]), Boolean(b[index])];
    if (knew[0] && knew[1]) together.both += 1;
    else if (knew[0]) together.only[0] += 1;
    else if (knew[1]) together.only[1] += 1;
    else {
      together.none += 1;
      together.noneQuestions.push(index);
    }
    if (!question.category) return;
    const category = categories.get(question.category) ?? { name: question.category, total: 0, correct: [0, 0] };
    category.total += 1;
    knew.forEach((value, player) => { category.correct[player] += value ? 1 : 0; });
    categories.set(question.category, category);
  });
  const list = [...categories.values()];
  const specialty = [0, 1].map((player) => {
    if (list.length < 2) return null;
    let best = null;
    // Ein Kapitel mit nur einer Frage (das Vorwort) ist kein Spezialgebiet, das wäre Glück.
    for (const category of list.filter((entry) => entry.total >= 2)) {
      const lead = (category.correct[player] - category.correct[1 - player]) / category.total;
      if (lead > 0 && (!best || lead > best.lead || (lead === best.lead && category.total > best.total))) {
        best = { name: category.name, lead, total: category.total };
      }
    }
    return best?.name ?? null;
  });
  return { together, categories: list, specialty, total: quiz.questions.length };
}

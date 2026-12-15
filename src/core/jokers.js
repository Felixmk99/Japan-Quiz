// Die drei Joker. Jeder darf pro Quiz genau einmal eingesetzt werden.
import { acceptedTexts, correctIndices, formatNumber } from './answers.js';
import { seededRandom } from './random.js';

export const JOKERS = {
  katana: {
    id: 'katana',
    name: 'Katana',
    tagline: '50 : 50',
    description: 'Ein Schwerthieb – und die Hälfte der falschen Antworten ist weg.',
    lore: 'Japanische Schwertschmiede falteten den Stahl immer wieder – dieses Katana schneidet nur durch falsche Antworten.',
  },
  omikuji: {
    id: 'omikuji',
    name: 'Omikuji',
    tagline: 'Orakel',
    description: 'Ein Orakelzettel vom Schrein verrät dir einen Tipp.',
    lore: 'Am Schrein zieht man Omikuji für ein paar Yen. Steht Pech darauf, knotet man den Zettel an ein Gestell – und lässt das Unglück einfach dort.',
  },
  daruma: {
    id: 'daruma',
    name: 'Daruma',
    tagline: 'Zweite Chance',
    description: 'Hinfallen, aufstehen: Liegst du falsch, darfst du noch einmal antworten.',
    confirm: 'Er gilt für diese Frage und ist danach verbraucht – auch wenn du gleich beim ersten Mal richtig liegst.',
    lore: 'Der Daruma hat keine Beine und keine Arme, aber er steht immer wieder auf: Nanakorobi yaoki – siebenmal hinfallen, achtmal aufstehen.',
  },
};

export const JOKER_IDS = Object.keys(JOKERS);

/** Wie viele falsche Antworten das Katana wegschneidet (0 = Joker hier nicht möglich). */
export function katanaCuts(question, eliminated = []) {
  if (question.type !== 'single' && question.type !== 'multiple') return 0;
  const remainingWrong = remainingWrongIndices(question, eliminated).length;
  return Math.max(0, Math.min(Math.ceil(remainingWrong / 2), remainingWrong - 1));
}

export function remainingWrongIndices(question, eliminated = []) {
  const correct = new Set(correctIndices(question));
  return question.options
    .map((_, index) => index)
    .filter((index) => !correct.has(index) && !eliminated.includes(index));
}

/** Ein Zahlenbereich, in dem die richtige Antwort liegt – nicht genau in der Mitte. */
export function numberHintRange(question, seed) {
  const answer = question.answer;
  const width = Math.max(Math.abs(answer) * 0.4, (question.tolerance ?? 0) * 4, 10);
  const offset = width * (0.2 + 0.6 * seededRandom(seed)());
  const step = 10 ** Math.floor(Math.log10(width / 10));
  let low = Math.floor((answer - offset) / step) * step;
  const high = Math.ceil((answer - offset + width) / step) * step;
  if (answer >= 0 && low < 0) low = 0;
  return [low, high];
}

/**
 * Der Tipp für den Omikuji-Joker oder null, wenn es keinen gibt.
 * Ohne eigenen hint erzeugt das Quiz selbst einen; bei "single" nennt das Orakel
 * eine (noch nicht weggeschnittene) falsche Antwort.
 */
export function hintFor(question, seed = question.id, eliminated = []) {
  if (question.hint) return question.hint;
  switch (question.type) {
    case 'number': {
      const [low, high] = numberHintRange(question, seed);
      const unit = question.unit ? ` ${question.unit}` : '';
      return `Die Antwort liegt zwischen ${formatNumber(low)} und ${formatNumber(high)}${unit}.`;
    }
    case 'text': {
      const word = acceptedTexts(question)[0].trim();
      const letters = word.match(/\p{L}|\p{N}/gu)?.length ?? word.length;
      const words = word.split(/[\s-]+/).filter(Boolean).length;
      const split = words > 1 ? ` in ${words} Wörtern` : '';
      return `Die Antwort beginnt mit „${word[0].toUpperCase()}“ und hat ${letters} Buchstaben${split}.`;
    }
    case 'multiple': {
      const count = correctIndices(question).length;
      return count === 1 ? 'Nur eine einzige Antwort ist richtig.' : `Genau ${count} Antworten sind richtig.`;
    }
    case 'single': {
      const wrong = remainingWrongIndices(question, eliminated);
      if (wrong.length === 0) return null;
      const index = wrong[Math.floor(seededRandom(seed)() * wrong.length)];
      return `„${question.options[index]}“ ist es jedenfalls nicht.`;
    }
    default:
      return null;
  }
}

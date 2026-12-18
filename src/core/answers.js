// Auswertung von Antworten für alle Fragetypen.

export const QUESTION_TYPES = ['single', 'multiple', 'number', 'text'];

const asList = (value) => (Array.isArray(value) ? value : [value]);

/** Vereinfacht Text für den Vergleich: Groß/klein, Akzente, Satzzeichen und Leerzeichen egal. */
export function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

// Zahlwörter hinter der Zahl: "14 Millionen" ist 14.000.000.
const MULTIPLIERS = [
  { pattern: /^(?:tsd|tausend)$/, factor: 1e3 },
  { pattern: /^(?:mio|mill|millionen?)$/, factor: 1e6 },
  { pattern: /^(?:mrd|milliarden?)$/, factor: 1e9 },
];

/** Das Zahlwort am Anfang eines Textes ("Mio. Einwohner" → 1e6) oder null. */
function multiplierOf(text) {
  const word = normalizeText(text).split(' ')[0];
  return MULTIPLIERS.find(({ pattern }) => pattern.test(word)) ?? null;
}

/**
 * Liest eine Zahl so, wie man sie in Deutschland eintippt:
 * "3776", "3.776", "3 776", "1,5" und auch "1.5" funktionieren,
 * genauso "ca. 3.700 m", "47 Präfekturen" oder "14 Millionen".
 * unit: die Einheit der Frage. Ist sie selbst ein Zahlwort (z. B. "Mio."),
 * wird alles in diese Einheit umgerechnet: "14", "14 Mio." und "14.000.000"
 * ergeben 14, "2 Mrd." ergibt 2000.
 * Gibt NaN zurück, wenn die Eingabe keine Zahl ist.
 */
export function parseNumber(input, unit = null) {
  if (typeof input === 'number') return input;
  const text = String(input ?? '')
    .trim()
    .toLowerCase()
    .replace(/[−–]/g, '-')
    .replace(/^(?:ca\.?|circa|zirka|etwa|ungefähr|ungefaehr|rund|knapp|fast|über|ueber|~|≈)\s*/u, '');
  const match = text.match(/^(-?[\d\s\u00a0\u202f'’.,]*\d)\s*([^\d]*)$/u);
  if (!match) return NaN;
  const rest = match[2].trim();
  if (rest && !/^[\p{L}%°²³.\s/]+$/u.test(rest)) return NaN;
  let number = match[1].replace(/[\s\u00a0\u202f'’]/g, '');
  const hasDot = number.includes('.');
  const hasComma = number.includes(',');
  if (hasDot && hasComma) {
    number = number.replace(/\./g, '').replace(',', '.');
  } else if (hasComma) {
    number = number.replace(',', '.');
  } else if (hasDot && /^-?\d{1,3}(\.\d{3})+$/.test(number)) {
    number = number.replace(/\./g, '');
  }
  if (!/^-?\d+(\.\d+)?$/.test(number)) return NaN;
  const typed = multiplierOf(rest);
  const inUnit = unit ? multiplierOf(unit) : null;
  // toPrecision gegen Rundungsreste wie 1.4 × 1e6 = 1399999.9999999998
  const exact = (value) => Number(value.toPrecision(12));
  const value = typed ? exact(Number(number) * typed.factor) : Number(number);
  if (!inUnit) return value;
  // Die Frage zählt in Mio. oder Mrd.: Eine nackte Zahl gilt schon in dieser Einheit,
  // außer sie ist offensichtlich ausgeschrieben (8.000.000 bei „Mio.“).
  return typed || value >= inUnit.factor ? exact(value / inUnit.factor) : value;
}

/** Positionen der richtigen Antwortmöglichkeiten (bei Auswahlfragen). */
export function correctIndices(question) {
  return asList(question.answer).map((answer) => question.options.indexOf(answer));
}

/** Alle akzeptierten Schreibweisen einer Textfrage. */
export function acceptedTexts(question) {
  return asList(question.answer).map(String);
}

/** Ist die Antwort vollständig genug, um sie abzuschicken? */
export function isResponseComplete(question, response) {
  switch (question.type) {
    case 'single':
      return Number.isInteger(response);
    case 'multiple':
      return Array.isArray(response) && response.length > 0;
    case 'number':
      return Number.isFinite(parseNumber(response, question.unit));
    case 'text':
      return normalizeText(response) !== '';
    default:
      return false;
  }
}

/** Wie viele Tippfehler bei einer Textantwort noch durchgehen (nach Länge des Worts). */
export function typoAllowance(text) {
  const length = normalizeText(text).length;
  if (length <= 4) return 0;
  return length <= 8 ? 1 : 2;
}

/** Wie viele Buchstaben muss man ändern, damit aus a b wird? (Levenshtein-Distanz) */
export function editDistance(a, b) {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    previous = current;
  }
  return previous[b.length];
}

const NO_CREDIT = { credit: 0, correct: false, typo: false };

/**
 * Bewertet eine Antwort.
 * credit: Anteil der Punkte (0 bis 1). Teilpunkte gibt es nur bei "multiple":
 *         (richtig gewählte − falsch gewählte) ÷ Anzahl richtiger Antworten, mindestens 0.
 * correct: ganz richtig? typo: richtig, aber mit kleinem Tippfehler (nur bei "text").
 */
export function evaluate(question, response) {
  switch (question.type) {
    case 'single': {
      const correct = Number.isInteger(response) && correctIndices(question)[0] === response;
      return correct ? { credit: 1, correct, typo: false } : NO_CREDIT;
    }
    case 'multiple': {
      if (!Array.isArray(response) || response.length === 0) return NO_CREDIT;
      const expected = new Set(correctIndices(question));
      const given = new Set(response);
      const hits = [...given].filter((index) => expected.has(index)).length;
      const misses = given.size - hits;
      const correct = hits === expected.size && misses === 0;
      return { credit: correct ? 1 : Math.max(0, hits - misses) / expected.size, correct, typo: false };
    }
    case 'number': {
      const value = parseNumber(response, question.unit);
      const correct = Number.isFinite(value) && Math.abs(value - question.answer) <= (question.tolerance ?? 0) + 1e-9;
      return correct ? { credit: 1, correct, typo: false } : NO_CREDIT;
    }
    case 'text': {
      const given = normalizeText(response);
      if (given === '') return NO_CREDIT;
      const accepted = acceptedTexts(question).map(normalizeText);
      if (accepted.includes(given)) return { credit: 1, correct: true, typo: false };
      const typo = question.typos !== false
        && accepted.some((text) => editDistance(text, given) <= typoAllowance(text));
      return typo ? { credit: 1, correct: true, typo: true } : NO_CREDIT;
    }
    default:
      return NO_CREDIT;
  }
}

/** Ist die Antwort ganz richtig? */
export function isCorrect(question, response) {
  return evaluate(question, response).correct;
}

/** Bei Zahlenfragen: Ist der Tipp zu hoch oder zu niedrig? */
export function numberDirection(question, response) {
  const value = parseNumber(response, question.unit);
  if (!Number.isFinite(value) || isCorrect(question, value)) return null;
  return value > question.answer ? 'high' : 'low';
}

/** Zahl auf Deutsch. Vierstellige Zahlen ohne Punkt, damit Jahreszahlen wie 1868 richtig aussehen. */
export function formatNumber(value) {
  const number = Number(value);
  return number.toLocaleString('de-DE', { maximumFractionDigits: 4, useGrouping: Math.abs(number) >= 10000 });
}

/** Zählt Elemente auf: "A", "A und B", "A, B und C". */
export function joinGerman(items) {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} und ${items.at(-1)}`;
}

/** Die richtige Antwort als lesbarer Text. */
export function describeCorrectAnswer(question) {
  switch (question.type) {
    case 'single':
    case 'multiple':
      return joinGerman(asList(question.answer));
    case 'number': {
      const unit = question.unit ? ` ${question.unit}` : '';
      const base = `${formatNumber(question.answer)}${unit}`;
      return question.tolerance ? `${base} (± ${formatNumber(question.tolerance)}${unit} zählt als richtig)` : base;
    }
    case 'text':
      return acceptedTexts(question)[0];
    default:
      return '';
  }
}

/** Die gegebene Antwort als lesbarer Text. */
export function describeResponse(question, response) {
  switch (question.type) {
    case 'single':
      return question.options[response] ?? '–';
    case 'multiple':
      return Array.isArray(response) && response.length
        ? joinGerman([...response].sort((a, b) => a - b).map((index) => question.options[index]))
        : '–';
    case 'number': {
      const value = parseNumber(response, question.unit);
      return Number.isFinite(value) ? `${formatNumber(value)}${question.unit ? ` ${question.unit}` : ''}` : '–';
    }
    case 'text':
      return String(response ?? '').trim() || '–';
    default:
      return '–';
  }
}

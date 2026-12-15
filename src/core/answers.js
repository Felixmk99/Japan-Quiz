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

/**
 * Liest eine Zahl so, wie man sie in Deutschland eintippt:
 * "3776", "3.776", "3 776", "1,5" und auch "1.5" funktionieren.
 * Gibt NaN zurück, wenn die Eingabe keine Zahl ist.
 */
export function parseNumber(input) {
  if (typeof input === 'number') return input;
  let text = String(input ?? '')
    .trim()
    .replace(/[\s  '’]/g, '')
    .replace(/^−/, '-');
  if (text === '') return NaN;
  const hasDot = text.includes('.');
  const hasComma = text.includes(',');
  if (hasDot && hasComma) {
    text = text.replace(/\./g, '').replace(',', '.');
  } else if (hasComma) {
    text = text.replace(',', '.');
  } else if (hasDot && /^-?\d{1,3}(\.\d{3})+$/.test(text)) {
    text = text.replace(/\./g, '');
  }
  return /^-?\d+(\.\d+)?$/.test(text) ? Number(text) : NaN;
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
      return Number.isFinite(parseNumber(response));
    case 'text':
      return normalizeText(response) !== '';
    default:
      return false;
  }
}

/** Prüft, ob eine Antwort richtig ist. */
export function isCorrect(question, response) {
  switch (question.type) {
    case 'single':
      return Number.isInteger(response) && correctIndices(question)[0] === response;
    case 'multiple': {
      if (!Array.isArray(response)) return false;
      const expected = new Set(correctIndices(question));
      const given = new Set(response);
      return expected.size === given.size && [...expected].every((index) => given.has(index));
    }
    case 'number': {
      const value = parseNumber(response);
      return Number.isFinite(value) && Math.abs(value - question.answer) <= (question.tolerance ?? 0) + 1e-9;
    }
    case 'text': {
      const given = normalizeText(response);
      return given !== '' && acceptedTexts(question).some((text) => normalizeText(text) === given);
    }
    default:
      return false;
  }
}

/** Bei Zahlenfragen: Ist der Tipp zu hoch oder zu niedrig? */
export function numberDirection(question, response) {
  const value = parseNumber(response);
  if (!Number.isFinite(value) || isCorrect(question, value)) return null;
  return value > question.answer ? 'high' : 'low';
}

export function formatNumber(value) {
  return Number(value).toLocaleString('de-DE', { maximumFractionDigits: 4 });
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
      const value = parseNumber(response);
      return Number.isFinite(value) ? `${formatNumber(value)}${question.unit ? ` ${question.unit}` : ''}` : '–';
    }
    case 'text':
      return String(response ?? '').trim() || '–';
    default:
      return '–';
  }
}

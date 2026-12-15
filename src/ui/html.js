// Winziger Helfer für HTML-Vorlagen: Werte werden automatisch maskiert,
// nur mit raw() markierte Inhalte (z. B. SVG-Grafiken) werden direkt eingefügt.

class RawHtml {
  constructor(value) {
    this.value = value;
  }

  toString() {
    return this.value;
  }
}

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ESCAPES[char]);

export const raw = (value) => new RawHtml(String(value));

function stringify(value) {
  if (value === null || value === undefined || value === false || value === true) return '';
  if (value instanceof RawHtml) return value.value;
  if (Array.isArray(value)) return value.map(stringify).join('');
  return escapeHtml(value);
}

export function html(strings, ...values) {
  return new RawHtml(strings.reduce((out, string, i) => out + string + (i < values.length ? stringify(values[i]) : ''), ''));
}

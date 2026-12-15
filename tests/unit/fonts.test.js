// Stehen in Fragen oder Texten neue Kanji/Kana, müssen sie auch in die verkleinerten
// Schriften (sonst zeigt der Browser sie in einer fremden Systemschrift).
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = new URL('../../', import.meta.url).pathname;
const CJK_START = 0x2e80; // wie in scripts/subset-fonts.py

function sourceFiles(dir) {
  return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(js|css)$/.test(entry.name) ? [path] : [];
  });
}

describe('Schriften', () => {
  it('enthalten alle japanischen Zeichen, die auf der Seite vorkommen', () => {
    const inFont = new Set(readFileSync(join(ROOT, 'assets/fonts/zeichen.txt'), 'utf8').trim());
    const files = [...sourceFiles('src'), 'index.html', 'karte.html'];
    const missing = new Set();
    for (const file of files) {
      for (const char of readFileSync(join(ROOT, file), 'utf8')) {
        if (char.codePointAt(0) >= CJK_START && !inFont.has(char)) missing.add(char);
      }
    }
    expect([...missing].join(''), 'Fehlende Zeichen: bitte python3 scripts/subset-fonts.py ausführen').toBe('');
  });
});

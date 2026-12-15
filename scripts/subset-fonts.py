"""Erzeugt kleine Webfont-Dateien (woff2) mit genau den Zeichen, die das Quiz braucht.

Die japanischen Originalschriften sind mehrere Megabyte groß. Dieses Skript
behält nur lateinische Zeichen, Satzzeichen und die Kanji/Kana, die im
Quellcode vorkommen. Neue Kanji im Fragenkatalog? Einfach erneut ausführen
(ein Test meldet sich, wenn man es vergessen hat):

    pip install fonttools brotli
    python3 scripts/subset-fonts.py

Die Original-Schriften (SIL Open Font License) lädt das Skript beim ersten Mal
aus dem Google-Fonts-Repository auf GitHub in den Ordner .fonts-cache/
(nicht im Repository). Wer sie schon hat, kann den Ordner angeben:

    python3 scripts/subset-fonts.py <Ordner mit den Original-TTF-Dateien>

Neben den Schriften entsteht assets/fonts/zeichen.txt: die Liste der
japanischen Zeichen, die drin sind. Damit prüft der Test, ob etwas fehlt.
"""
import pathlib
import sys
import urllib.request

from fontTools import subset

ROOT = pathlib.Path(__file__).resolve().parent.parent
SOURCES = sorted([*ROOT.glob('src/**/*.js'), *ROOT.glob('src/**/*.css'), ROOT / 'index.html', ROOT / 'karte.html'])
FONTS = {
    'ShipporiMinchoB1-ExtraBold.ttf': 'shippori-mincho-b1-800.woff2',
    'ZenKakuGothicNew-Regular.ttf': 'zen-kaku-gothic-new-400.woff2',
    'ZenKakuGothicNew-Bold.ttf': 'zen-kaku-gothic-new-700.woff2',
}
DOWNLOAD = 'https://raw.githubusercontent.com/google/fonts/main/ofl/'
FOLDERS = {'ShipporiMincho': 'shipporiminchob1/', 'ZenKakuGothicNew': 'zenkakugothicnew/'}
CACHE = ROOT / '.fonts-cache'
# Ab hier zählt ein Zeichen als „japanisch“ (Kana, Kanji, japanische Satzzeichen).
CJK_START = 0x2E80
BASE = (
    [*range(0x20, 0x7F)]          # ASCII
    + [*range(0xA0, 0x100)]       # Latin-1: ä ö ü ß é …
    + [*range(0x2010, 0x2027)]    # Gedankenstriche, Anführungszeichen, …
    + [0x2030, 0x2039, 0x203A, 0x20AC, 0x2192, 0x2190, 0x2193, 0x25EF, 0x2715, 0x00D7, 0x30FB]
)


def used_characters():
    chars = set()
    for path in SOURCES:
        chars.update(ord(char) for char in path.read_text(encoding='utf-8') if ord(char) >= CJK_START)
    return chars


def originals():
    """Lädt die Original-Schriften einmalig in .fonts-cache/ (rund 20 MB)."""
    CACHE.mkdir(exist_ok=True)
    for name in FONTS:
        target = CACHE / name
        if target.exists():
            continue
        folder = next(path for prefix, path in FOLDERS.items() if name.startswith(prefix))
        print(f'Lade {name} …')
        with urllib.request.urlopen(DOWNLOAD + folder + name, timeout=120) as response:
            target.write_bytes(response.read())
    return CACHE


def main(source_dir):
    codepoints = sorted(set(BASE) | used_characters())
    out_dir = ROOT / 'assets' / 'fonts'
    out_dir.mkdir(parents=True, exist_ok=True)
    for source, target in FONTS.items():
        options = subset.Options()
        options.flavor = 'woff2'
        options.layout_features = ['*']
        options.name_IDs = ['*']
        font = subset.load_font(str(pathlib.Path(source_dir) / source), options)
        subsetter = subset.Subsetter(options)
        subsetter.populate(unicodes=codepoints)
        subsetter.subset(font)
        subset.save_font(font, str(out_dir / target), options)
        print(f'{target}: {(out_dir / target).stat().st_size // 1024} KB')
    cjk = ''.join(chr(c) for c in codepoints if c >= CJK_START)
    (out_dir / 'zeichen.txt').write_text(cjk + '\n', encoding='utf-8')
    print('Zeichen:', cjk)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else originals())

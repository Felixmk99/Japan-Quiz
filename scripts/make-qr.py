"""Erzeugt den QR-Code für die Weihnachtskarte (assets/qr.svg).

    pip install segno
    python3 scripts/make-qr.py [Adresse]

Ohne Adresse zeigt der Code auf die veröffentlichte Seite. Der Rand aus vier
hellen Kästchen gehört dazu, damit Handy-Kameras den Code sicher erkennen.
"""
import pathlib
import sys

import segno

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = 'https://felixmk99.github.io/Japan-Quiz/'


def main(url):
    qr = segno.make(url, error='q', micro=False)
    target = ROOT / 'assets' / 'qr.svg'
    qr.save(str(target), kind='svg', scale=1, border=4, dark='#1d1a17', light='#fbf6ea',
            xmldecl=False, omitsize=True, title=f'QR-Code: {url}')
    print(f'{target.relative_to(ROOT)}: Version {qr.version}, {qr.symbol_size(scale=1, border=0)[0]} Kästchen, {url}')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else URL)

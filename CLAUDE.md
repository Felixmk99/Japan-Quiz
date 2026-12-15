# Japan-Quiz: Hinweise für Claude

Ein Weihnachtsgeschenk: Mama und Papa lesen „Japan: Einblicke in ein faszinierendes Land“
(Françoise Hauser, 272 Seiten) und treten danach im Quiz gegeneinander an. Statische Seite ohne
Build (Vanilla-JS-Module), veröffentlicht über GitHub Pages aus `main`. Alles Weitere steht in
der [README](README.md).

## Allgemein

- Texte auf Deutsch, Mama und Papa werden mit „du“ bzw. „ihr“ angesprochen. Locker und mit
  Augenzwinkern, wenige Gedankenstriche (–), keine steifen Formulierungen.
- Japanische Wörter in Romaji ohne Längenstriche schreiben (Tokyo, Kyoto, Shotaijo), die
  Schriften haben kein ō oder ū.
- Nach jeder sinnvollen Etappe: `npm test`, kleiner Commit mit deutscher Nachricht, pushen
  (auch `main`), danach den GitHub-Actions-Lauf prüfen.
- Fotos (von Mama und Papa oder von Buchseiten) kommen nie ins Repository. Das Repository ist
  öffentlich.

## Fragen aus Fotos von Buchseiten

Die echten Fragen entstehen aus Fotos der Buchseiten, meist etwa fünf Fotos pro Nachricht.
Ziel: etwa 25, höchstens 50 Fragen. Sie stehen in `src/content/quiz.js` (Format oben in der
Datei erklärt).

### Ablauf pro Stapel

1. Jede Seite gründlich lesen. Nur fragen, was wirklich auf der Seite steht. Ist etwas
   unscharf oder abgeschnitten, nachfragen statt raten.
2. Pro Foto ein bis zwei Fragen in `src/content/quiz.js` eintragen, mit `page` (Seitenzahl)
   und `category` (das Kapitel des Buchs, gleich geschrieben wie bei den anderen Fragen dieses
   Kapitels). Kam das Inhaltsverzeichnis mit, die Kapitelnamen von dort nehmen.
3. Beim ersten Stapel die zehn Beispielfragen löschen und den Kommentar
   „BEISPIELFRAGEN – bitte … ersetzen“ anpassen.
4. Neue Kanji oder Kana in Fragen oder Erklärungen: `python3 scripts/subset-fonts.py`
   (lädt die Original-Schriften selbst; der Test `fonts.test.js` meldet fehlende Zeichen).
5. `npm test`, Commit (z. B. „Fragen zu Seite 40 bis 71“), pushen.
6. Kurz zurückmelden: jede neue Frage mit richtiger Antwort und Seite, dazu der Stand
   (Anzahl, Mischung der Typen, Kapitel). Zum Durchklicken: Testmodus, „Lösungen zeigen“.

### So sollen die Fragen sein

- **Machbar:** Wer das Buch gelesen hat, schafft etwa 70 %. Keine Fangfragen zu Fußnoten oder
  Nebensätzen. Lieber das, was beim Lesen hängen bleibt: Begriffe, Bräuche, Orte, Anekdoten,
  Benimmregeln, überraschende Fakten.
- **Abwechslung:** grob ein Drittel bis die Hälfte `single`, der Rest gemischt aus `multiple`,
  `number` und `text`. Nie drei gleiche Typen hintereinander. Reihenfolge ungefähr wie im
  Buch, damit sich das Quiz wie eine Reise durchs Buch anfühlt.
- **`single`:** vier Antworten. Die falschen sind plausibel, aus demselben Themenfeld und
  ähnlich lang und gebaut wie die richtige (die richtige darf nicht die längste oder genaueste
  sein). Gern echte japanische Begriffe, Orte oder Personen, die es gibt, am besten solche, die
  auch im Buch vorkommen. Höchstens bei jeder fünften Frage eine augenzwinkernde Antwort.
- **`multiple`:** vier oder fünf Antworten, zwei bis drei davon richtig (die Prüfung verlangt
  mindestens zwei richtige und eine falsche).
- **`number`:** nur für Zahlen, die im Buch auffallen. Großzügige `tolerance` (etwa 10 bis
  20 %, bei Jahreszahlen je nach Bekanntheit 0 bis 20 Jahre), `unit` wo es hilft.
- **`text`:** nur für kurze, zentrale Begriffe. Alle üblichen Schreibweisen als Liste
  angeben (z. B. `['Onsen', 'heiße Quelle']`).
- **`explanation`** (Pflicht bei unseren Fragen): ein bis drei kurze Sätze. Warum das stimmt,
  dazu ein Häppchen japanische Kultur, gern mit dem Begriff in Kanji und Romaji
  (z. B. 鳥居 Torii). Das Kultur-Extra darf über das Buch hinausgehen, muss aber stimmen. In
  eigenen Worten schreiben, nicht aus dem Buch abschreiben (das Repository ist öffentlich).
- **`hint`:** bei `single` und `text`, wenn der automatische Tipp schwach wäre. Er darf
  schmunzeln lassen, aber die Antwort nicht verraten.
- **`id`:** kurz und sprechend (`onsen-regeln`), nur a–z, 0–9 und -.

### Zum Schluss

- Übersicht aller Fragen zeigen (Typen, Kapitel, Seiten) und gemeinsam auf 25 bis 50 kürzen.
- Sobald Mama oder Papa angefangen haben, keine Fragen mehr hinzufügen, löschen oder ids
  ändern (sonst starten alle Spielstände neu). Texte, Tipps und Erklärungen korrigieren geht
  jederzeit.
- Vor der Übergabe: `npm run check:firebase -- --duell` (echte Spielstände müssen leer sein,
  sonst `-- --leeren`).

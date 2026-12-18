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

Die echten Fragen entstehen aus Fotos der Buchseiten, meist drei bis fünf Fotos pro Nachricht.
Ziel: 53 Fragen, eine pro Station des Tokaido (die Wanderung im Quiz, siehe README). Sie
stehen in `src/content/quiz.js` (Format oben in der Datei erklärt).

Die Kapitel laut Inhaltsverzeichnis. `category` genau so schreiben; die Anzahl ist ein Richtwert,
ungefähr nach Länge der Kapitel:

| `category` | Seiten | Fragen |
|---|---|---|
| (K)Ein Vorwort (mit der Karte auf S. 6) | 6–8 | 1 |
| In die Vollen – nur in Japan | 9–44 | 7 |
| Diesseits und Jenseits | 45–82 | 7 |
| Japan und das Glück | 83–100 | 3 |
| Das Beste draus machen! | 101–126 | 5 |
| (Un-)Gefährliches Japan | 127–152 | 5 |
| Schräge Importe | 153–170 | 3 |
| Männerkram | 171–196 | 5 |
| Für Sprachen-Nerds | 197–220 | 5 |
| Unbekannte Japaner | 221–240 | 4 |
| Kulinarisches | 241–267 | 5 |

### Ablauf pro Stapel

1. Erst alle Fotos des Stapels gründlich lesen, dann pro Seite die ein, zwei besten Fakten
   auswählen (siehe „Was sich lohnt“). Nur fragen, was wirklich auf der Seite steht. Ist etwas
   unscharf oder abgeschnitten, nachfragen statt raten.
2. Pro Foto eine Frage, wo es sich lohnt zwei, wo nichts taugt auch keine. Sie kommen in
   `src/content/quiz.js`, mit `page` (Seitenzahl) und `category` (das Kapitel aus der Tabelle
   oben, genau so geschrieben). Den Fragetyp passend zum Fakt wählen und dabei auf die Fragen
   davor achten, auch die aus früheren Stapeln (Abwechslung, Joker).
3. Neue Fragen nach Seite einsortieren, nicht einfach hinten anhängen (falls Fotos mal nicht
   der Reihe nach kommen).
4. Neue Kanji oder Kana in Fragen oder Erklärungen: `python3 scripts/subset-fonts.py`
   (lädt die Original-Schriften selbst; der Test `fonts.test.js` meldet fehlende Zeichen).
5. Prüfen, Commit (z. B. „Fragen zu Seite 40 bis 71“), pushen. Pro Stapel reichen die schnellen
   Prüfungen: `npm run check:fragen` und `npm run test:unit` (Sekunden). Sie prüfen die Regeln
   unten, soweit sie sich prüfen lassen, und die Schriften. Die Browser-Tests laufen nach dem
   Push auf GitHub mit; deren Ergebnis beim nächsten Stapel ansehen, lokal `npm test` erst zum
   Schluss. Meldet eine Prüfung etwas, die Frage verbessern, nie die Prüfung lockern.
6. Kurz zurückmelden: jede neue Frage mit richtiger Antwort und Seite, dazu der Stand
   (Anzahl, Mischung der Typen, Kapitel; `npm run check:fragen` zeigt die Übersicht samt
   Hinweisen). Unsichere Stellen und Abweichungen vom allgemeinen Wissen ausdrücklich nennen.
   Zum Durchklicken: Testmodus, „Lösungen zeigen“.

### So sollen die Fragen sein

Grundlage: die gängigen Regeln für Multiple-Choice-Fragen (Haladyna, Downing & Rodriguez) und
Erfahrungen von Quiz-Autoren. Kurz gesagt: Wer das Buch gelesen hat, soll sich klug fühlen, wer
nicht, soll ernsthaft ins Grübeln kommen. Und jede Frage hinterlässt ein kleines Aha.

**Was sich lohnt**

- Das, was man nach dem Lesen beim Abendessen weitererzählt und was beim Lesen hängen bleibt:
  überraschende Fakten, Anekdoten, Bräuche, Benimmregeln, Begriffe, Orte, Zahlen zum Staunen.
  Probe: Würde Mama sagen „Ach, das stand ja drin!“?
- Nur, was wirklich auf der Seite steht. Sagt das Buch etwas anderes als andere Quellen, gilt
  das Buch („laut Buch“), und es kommt in die Rückmeldung (Schritt 6).
- **Machbar:** Wer das Buch gelesen hat, schafft etwa 70 %. Keine Fangfragen zu Fußnoten,
  Nebensätzen oder Bildunterschriften. Eine Frage, ein Gedanke.
- Gegenprobe: Errät jemand ohne das Buch die Antwort sicher, ist die Frage zu leicht oder die
  falschen Antworten sind zu schwach.
- Nichts, was schnell veraltet (Preise, Einwohnerzahlen, Rekorde), höchstens mit „laut Buch“.
- Über alle Kapitel verteilt, ungefähr im Verhältnis zu ihrer Länge (Richtwerte in der Tabelle
  oben).

**Der Fragetext**

- Lässt sich beantworten, auch wenn man die Antworten zuhält. Also nicht „Was stimmt über
  Onsen?“, sondern eine klare Frage.
- Mit kleinem Aufhänger, gern als Szene von der Reise („Ihr kommt abends ins Ryokan …“,
  „Im Supermarkt in Osaka …“). Der Aufhänger gibt Halt, verrät aber nichts.
- Höchstens zwei kurze Sätze, gut lesbar auf dem Handy.
- Eindeutig: genau eine richtige Antwort (bei `multiple` eine klare Menge).
- Keine Verneinung („Was ist nicht …“), denn das Quiz kann nichts hervorheben.
- Keine grammatischen Hinweise: Artikel, Einzahl/Mehrzahl und Fall passen zu allen Antworten.

**Die falschen Antworten** (das Wichtigste)

- Jede falsche Antwort lockt jemanden, der das Buch nicht gelesen hat, ernsthaft. Wer es
  gelesen hat, erkennt sie als falsch. Meist überzeugen nur ein, zwei falsche Antworten
  wirklich, also jede einzeln prüfen.
- Woher nehmen, in dieser Reihenfolge:
  1. Aus dem Buch selbst: andere Städte, Feste, Speisen, Personen oder Jahre, die auch
     vorkommen (auf den Seiten dieses oder früherer Stapel; die bisherigen Fragen zeigen, was
     schon dran war). Das lockt am meisten, weil es beim Lesen auch dran war.
  2. Verbreitete Irrtümer und Klischees über Japan.
  3. Echte, leicht verwechselbare Begriffe aus demselben Feld (Onsen, Sento, Ryokan,
     Minshuku). Gern japanische Begriffe, Orte oder Personen, die es wirklich gibt.
  4. Bei Zahlen und Jahren: realistische Nachbarwerte derselben Größenordnung.
- Alle Antworten aus derselben Kategorie und gleich gebaut: nur Städte, nur Gerichte, nur
  Jahreszahlen; ähnlich lang, gleiche Form.
- Keine Verräter:
  - Die richtige ist nicht die längste, genaueste oder einzige mit Einschränkung („meistens“,
    „in der Regel“).
  - „immer“, „nie“, „nur“ stehen nicht nur bei den falschen Antworten.
  - Ein auffälliges Wort aus der Frage taucht nicht nur in der richtigen Antwort auf.
  - Die richtige ist nicht die Schnittmenge der anderen (etwa drei Antworten mit „Kyoto“ und
    eine davon richtig).
- Kein „Alle genannten“ oder „Keine davon“, keine Antworten, die sich überschneiden.
- Augenzwinkern höchstens bei jeder fünften Frage, und dann als eine von drei falschen. Die
  anderen beiden bleiben verlockend.

**Pro Fragetyp**

- **Abwechslung:** grob ein Drittel bis die Hälfte `single`, der Rest gemischt aus `multiple`,
  `number` und `text`. Nie drei gleiche Typen hintereinander.
- **`single`:** genau vier Antworten (dann streicht der Katana-Joker zwei falsche) und immer
  ein eigener `hint` (siehe Joker).
- **`multiple`:** vier oder fünf kurze, gleich gebaute Aussagen, mindestens zwei richtige und
  zwei falsche: bei vier Aussagen also genau zwei richtige, bei fünf zwei oder drei. Jede ist
  laut Buch klar richtig oder falsch, keine halb richtigen, denn falsche Kreuze kosten Punkte.
- **`number`:** nur für Zahlen, die im Buch auffallen und hängen bleiben, nichts zum
  Ausrechnen. Großzügige `tolerance`, damit trifft, wer die Größenordnung kennt (etwa 10 bis
  20 %, bei Jahreszahlen je nach Bekanntheit 0 bis 20 Jahre). `unit` bei allem außer
  Jahreszahlen (siehe Joker).
- **`text`:** nur für kurze, zentrale Begriffe, die sich leicht schreiben lassen (Onsen, Sake,
  Bento). Lange oder schwierige japanische Wörter lieber als `single`. Die Frage macht den
  Begriff eindeutig. Alle üblichen Schreibweisen und die deutsche Entsprechung als Liste
  angeben, der gefragte Begriff zuerst (z. B. `['Onsen', 'heiße Quelle']`). Kein ähnlicher
  anderer Begriff, den die Tippfehler-Toleranz durchließe.

**Joker** (jede Frage muss zu allen dreien passen)

- **Katana** streicht falsche Antworten, nur bei `single` und `multiple`. Es braucht dafür
  mindestens zwei falsche Antworten, daher die Zahlen oben. Bei `number` und `text` gibt es
  absichtlich kein Katana.
- **Omikuji** zeigt den `hint`. Ohne eigenen baut das Quiz selbst einen, der passt aber nicht
  überall:
  - `single`: Der automatische nennt nur eine falsche Antwort, schwächer als das Katana. Darum
    immer ein eigener: ein Anhaltspunkt aus dem Buch, der keine der vier Antworten nennt und die
    richtige auch nicht über ihre Form verrät („das längste Wort“).
  - `multiple`: automatisch „Genau 2 Antworten sind richtig“. Das passt, ein eigener nur, wenn
    er mehr hilft.
  - `number`: automatisch ein Bereich um die Zahl (etwa 40 % breit, bei Jahreszahlen etwa 60
    Jahre). Eine ganze Zahl zwischen 1000 und heute ohne `unit` gilt als Jahreszahl, darum
    bekommt jede andere Zahl eine `unit` (1600 `'Tempel'`, 3776 `'m'`). Ein eigener Tipp nennt
    die Zahl nicht.
  - `text`: automatisch Anfangsbuchstabe und Buchstabenzahl des ersten Eintrags, darum steht
    der gefragte Begriff vorn. Bei Wörtern mit höchstens fünf Buchstaben (Sake, Yen) verrät das
    fast alles: dann ein eigener `hint`.
- **Daruma** gibt einen zweiten Versuch, bei Zahlen mit „zu hoch“ oder „zu niedrig“. Das geht
  bei jeder Frage, da ist nichts zu beachten.

**Erklärung, Tipp, id**

- **`explanation`** (Pflicht bei unseren Fragen): ein bis drei kurze Sätze. Die richtige
  Antwort zeigt das Quiz schon, also erklären, warum das stimmt, dazu ein Häppchen japanische
  Kultur, gern mit dem Begriff in Kanji und Romaji (z. B. 鳥居 Torii). Wo es passt, ein kleiner
  Reisetipp für den Mai. Das Kultur-Extra darf über das Buch hinausgehen, muss aber stimmen.
  Wer falsch lag, soll schmunzeln oder „aha“ denken, nicht belehrt werden. In eigenen Worten
  schreiben, nicht aus dem Buch abschreiben (das Repository ist öffentlich).
- **`hint`:** bei `single` immer, sonst wenn der automatische Tipp schwach wäre (siehe Joker).
  Er schließt eine Denkrichtung aus oder gibt einen Anhaltspunkt aus dem Buch. Er darf
  schmunzeln lassen, aber die Antwort nicht verraten.
- **`id`:** kurz und sprechend (`onsen-regeln`), nur a–z, 0–9 und -.

**Verlauf**

- Reihenfolge ungefähr wie im Buch, damit sich das Quiz wie eine Reise durchs Buch anfühlt.
- Die erste Frage ist leicht, zum Warmwerden. Die letzte ist ein schöner Abschluss, etwa die
  beste Anekdote. Nie zwei schwere hintereinander.

**Kurz-Check für jede Frage**

1. Steht es genau so auf der Seite (`page` stimmt)?
2. Antworten zugehalten: Kann man die Frage trotzdem beantworten?
3. Genau eine richtige Antwort, ohne Wenn und Aber?
4. Jede falsche Antwort verlockend, aus derselben Kategorie, ohne Verräter?
5. Macht die Frage Spaß, würde man das weitererzählen?
6. Erklärung mit Aha, in eigenen Worten?
7. Passen die Joker (eigener Tipp bei `single`, `unit` bei Zahlen, Begriff vorn bei `text`)?

Punkt 7 und alles Zählbare (Antwortzahlen, Längen, Längenstriche, Abwechslung) prüft `npm test`
mit. Die Punkte 1 bis 6 bleiben Handarbeit.

**Beispiel**

- Schwach: „Was ist ein Torii?“ mit Tor / Hut / Fisch / Auto. Die falschen Antworten sind
  absurd, raten reicht.
- Gut: „Ihr lauft auf einen Schrein zu und geht unter einem roten Tor hindurch. Wie heißt
  es?“ mit Torii / Ema / Shimenawa / Komainu. Alles Dinge, die man an einem Schrein sieht.
  Erklärung: „鳥居 Torii markiert den Übergang in den heiligen Bereich. Reisetipp: Am Rand
  durchgehen, die Mitte gilt als Weg der Götter.“

### Zum Schluss

- Übersicht aller Fragen zeigen (`npm run check:fragen`: Typen, Kapitel, Seiten) und gemeinsam
  durchgehen: Mischung der Kapitel und Typen, leichte erste Frage, schöne letzte Frage.
- Sobald Mama oder Papa angefangen haben, keine Fragen mehr hinzufügen, löschen oder ids
  ändern (sonst starten alle Spielstände neu). Texte, Tipps und Erklärungen korrigieren geht
  jederzeit.
- Vor der Übergabe: `npm run check:firebase -- --duell` (echte Spielstände müssen leer sein,
  sonst `-- --leeren`).

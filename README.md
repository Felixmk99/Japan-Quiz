# 🌊 Das große Japan-Quiz

Ein Weihnachtsgeschenk zum Buch **„Japan: Einblicke in ein faszinierendes Land“** von Françoise Hauser:
Mama und Papa lesen das Buch zur Vorbereitung auf ihre Japan-Reise – und beweisen danach im Quiz,
wer es wirklich gelesen (und verstanden) hat. Am Ende entscheidet das große Duell, wer die
goldene Glückskatze bekommt.

Gestaltet im Stil klassischer japanischer Holzschnitte (Ukiyo-e) – inspiriert von Hokusais
„Die große Welle vor Kanagawa“. Alle Grafiken sind selbst gezeichnete SVGs, es gibt keine
externen Abhängigkeiten im Browser und keinen Server: Die Seite läuft komplett statisch,
z. B. auf GitHub Pages.

## Was das Quiz kann

- **Countdown bis zum Abflug** mit tickender Uhr, einem Torii-Pfad für die Lesezeit seit der
  Bescherung („272 Seiten ÷ 98 Tage = nur 3 Seiten am Tag“) – und einem **Namahage**, dem
  Dämon aus Oga, der nach Faulpelzen sucht. Anklicken lohnt sich (er grummelt zurück).
- **Japan zum Aufwärmen:** täglich wechselndes „Bohnenwissen“ (Mame-chishiki), ein Reise-Orakel
  (Omikuji) zum Ziehen und nützliche Sätze für die Reise.
- **Spielerwahl:** Mama (Geisha) oder Papa (Samurai) – jede:r spielt das Quiz einmal,
  nach einem Ehrenwort: Buch und Internet bleiben zu.
- **Vier Fragetypen:** eine richtige Antwort, mehrere richtige Antworten (mit Teilpunkten),
  Zahl eingeben (mit Toleranz, z. B. ± 50 m; „ca. 3.700 m“ wird auch verstanden) und Wort
  eingeben (Groß-/Kleinschreibung egal, kleine Tippfehler werden verziehen).
- **Drei Joker, jeder einmal pro Quiz:**
  - **Katana** (50 : 50) – streicht die Hälfte der falschen Antworten.
  - **Omikuji** (Orakel) – zeigt einen Tipp (eigener `hint` oder automatisch erzeugt).
  - **Daruma** (zweite Chance) – nach einer falschen Antwort darf man nochmal; es zählt der
    bessere der beiden Versuche.
- **Pausieren jederzeit:** Der Fortschritt wird im Browser gespeichert.
- **Titel nach Punkten:** vom „Tourist mit Selfie-Stick“ bis zum „Großmeister“ – jeweils mit
  kleiner Geschichte dazu (Shogune, die 47 Ronin, …).
- **Japanische Reaktionen:** „すごい！ Sugoi!“ bei richtigen Antworten, „惜しい！ Oshii!“ bei
  Teilpunkten und ein tröstendes Sprichwort (Kotowaza) bei falschen.
- **Das große Duell:** Wer mehr Punkte hat, gewinnt den *Goldenen Maneki-neko*, die andere
  Person bekommt einen *Daruma mit nur einem Auge*. Bei Gleichstand gewinnt, wer weniger Joker
  gebraucht hat – sonst gibt es zwei Papierkraniche für beide.
- **Auflösung:** Erst wenn beide fertig sind, wird angezeigt, wer welche Frage richtig hatte.
- **Für Handy und Computer:** große Tippflächen, Aktionsleiste immer erreichbar, Tastatur-
  bedienung am Computer (1–4 bzw. A–D wählen, Enter bestätigt).

### Punkte im Detail

- Jede Frage bringt `pointsPerQuestion` Punkte (oder `points` an der Frage).
- **Mehrfachauswahl:** volle Punkte für genau die richtigen Antworten, sonst Teilpunkte:
  (richtig gewählte − falsch gewählte) ÷ Anzahl richtiger Antworten. Wer einfach alles
  ankreuzt, bekommt also kaum etwas.
- **Text:** ab 5 Buchstaben ist 1 Tippfehler erlaubt, ab 9 Buchstaben 2 („Shinkasen“ zählt).
  Mit `typos: false` an der Frage lässt sich das abschalten.
- **Zahlen:** „ca. 3.700 m“, „1,5“ oder „14 Millionen“ werden verstanden (Tausend, Mio. und Mrd.
  werden umgerechnet, außer die Frage hat selbst `unit: 'Mio.'`). Kann die Eingabe nicht als Zahl gelesen
  werden („zwölf“, „3 oder 4“), erklärt ein Hinweis, warum der Knopf noch nicht geht.
  Vierstellige Zahlen werden ohne Punkt angezeigt, damit Jahreszahlen wie 1868 richtig aussehen.
- Die Bewertung wird beim Antworten gespeichert. Korrigiert man später eine Lösung, ändern sich
  fertige Ergebnisse nicht mehr.

### Spielen Mama und Papa auf verschiedenen Handys – gleichzeitig?

Geht! Jede:r spielt im eigenen Browser. Ist die **automatische Siegerehrung** eingerichtet (siehe
unten), landet jedes fertige Ergebnis in einer kleinen Online-Datenbank. Jedes Handy schaut dort
beim Öffnen und – solange das Duell noch offen ist – alle paar Sekunden nach. Sobald beide fertig
sind, erscheint die **Siegerehrung** (Hauptpreis, Trostpreis – oder bei Gleichstand für beide) auf
beiden Handys von selbst. Die einzelnen Antworten bleiben dabei geheim: Übertragen wird nur, was
auch im Ergebnis-Link steckt (Punkte, richtig/falsch pro Frage, Joker, Dauer).

Ohne Datenbank (oder ohne Internet) geht es per Link: Auf der Ergebnisseite gibt es den Kasten
**„Ergebnis verschicken“** mit „Per WhatsApp senden“ und „Link kopieren“. Wer den Link des anderen
öffnet, hat beide Ergebnisse – und damit die Siegerehrung.

Der Link ist außerdem die **Sicherung**: Browser (vor allem Safari) räumen Daten von Seiten, die
lange nicht besucht wurden, manchmal auf. Öffnet man dann den eigenen Link aus dem Chat, ist das
Ergebnis wieder da.

### Automatische Siegerehrung einrichten (Firebase, kostenlos)

1. Auf [console.firebase.google.com](https://console.firebase.google.com) ein Projekt anlegen
   (z. B. „japan-quiz“, Google Analytics braucht es nicht) – oder ein vorhandenes nehmen.
2. Links **Build → Realtime Database → Datenbank erstellen**, Standort **Belgien (europe-west1)**,
   „Im gesperrten Modus starten“.
3. Im Tab **Regeln** den Inhalt von [`firebase.rules.json`](firebase.rules.json) einfügen und
   **Veröffentlichen** (hat die Datenbank schon Regeln, nur den Block `"japanQuiz"` dazunehmen).
   Heißen die Spieler anders als `mama`/`papa`, dort anpassen – ein Test passt darauf auf.
4. Die Adresse der Datenbank (steht über den Daten, z. B.
   `https://japan-quiz-default-rtdb.europe-west1.firebasedatabase.app`) in `src/content/quiz.js`
   bei `onlineDuel` eintragen. Die Adresse ist nicht geheim.
5. Prüfen: `npm run check:firebase` testet gegen die echte Datenbank, ob Lesen und Schreiben
   klappen und alles andere abgewiesen wird (nur im Bereich des Testmodus).

Gut zu wissen:

- Der **Testmodus** nutzt online einen eigenen Bereich (`japanQuiz/test`). Dort kann man den
  Abgleich mit zwei Handys gefahrlos ausprobieren.
- **Zurücksetzen** löscht das Ergebnis auch online. Hat jemand auf mehreren Geräten gespielt,
  dort jeweils zurücksetzen – sonst lädt das andere Gerät sein Ergebnis wieder hoch.
- Ändert sich der Fragenkatalog, passen alte Ergebnisse nicht mehr und werden ignoriert.
- Zwei Geräte überschreiben sich nie gegenseitig: Hochgeladen wird beim Beenden des Quiz und
  sonst nur, wenn online noch nichts oder nur ein älteres Ergebnis liegt (z. B. nach einem
  Zurücksetzen ohne Internet). Und wer gerade selbst spielt, wird nicht überschrieben.

Spielen beide nacheinander auf **einem** Gerät, ist auch das kein Problem – selbst wenn die Seite
in zwei Tabs offen ist: Jeder Tab übernimmt den neuesten Spielstand, sobald man zu ihm zurückkehrt.

## Fragen eintragen

Alle Inhalte stehen in **[`src/content/quiz.js`](src/content/quiz.js)** – Einstellungen
(Spielernamen, Wappen, Widmung, Punkte) und die Fragen. Dort sind zehn Beispielfragen drin,
die alle Fragetypen zeigen; sie werden durch die Fragen zum Buch ersetzt.

**Countdown:** `departureDate: '2027-05-12'` ist der Abflug (gern auch mit Uhrzeit:
`'2027-05-12T10:30'`), `giftDate` die Bescherung, ab der die Lesezeit läuft, `book.pages`
die Seitenzahl für „X Seiten am Tag“. `book.cover` ist das kleine Buchbild neben der Welle
(`assets/book-cover.jpg`, weglassen geht auch).

Häppchen, Orakel, Reisesätze, Sprichwörter und die Sprüche des Namahage stehen in
**[`src/content/culture.js`](src/content/culture.js)** – dort darf man nach Herzenslust ergänzen.

```js
{
  id: 'fuji-hoehe',          // eindeutig, nur a–z, 0–9 und -
  type: 'number',            // single | multiple | number | text
  category: 'Natur',         // optional, z. B. das Kapitel im Buch
  question: 'Wie hoch ist der Fuji?',
  answer: 3776,
  tolerance: 50,             // nur bei number: ± 50 zählt als richtig
  unit: 'm',                 // nur bei number
  hint: 'Knapp unter 4.000 Metern.',       // optional, für den Omikuji-Joker
  explanation: 'Siehe Seite 42 im Buch …', // optional, wird nach dem Antworten gezeigt
}
```

Bei `single` ist `answer` der Text der richtigen Antwort, bei `multiple` eine Liste
(`['Kyoto', 'Nara']`), bei `text` ein Wort oder eine Liste erlaubter Schreibweisen.
Alle Felder sind oben in der Datei ausführlich erklärt.

**Tippfehler fallen sofort auf:** Stimmt etwas nicht (z. B. die richtige Antwort fehlt in den
Optionen), zeigt die Webseite statt des Quiz eine Liste der Probleme – und die automatischen
Tests auf GitHub schlagen fehl.

> Wichtig: Nachdem Mama oder Papa angefangen haben, die `id`s der Fragen nicht mehr ändern und
> keine Fragen mehr hinzufügen oder löschen. Darüber werden die Antworten gespeichert, und die
> Ergebnisse von Mama und Papa müssen zu denselben Fragen gehören. Ändert sich die Liste der
> Fragen trotzdem, fangen alle Spielstände von vorne an. Das ist Absicht: So bleibt kein
> Ergebnis zu den Beispielfragen hängen. Texte, Tipps und Erklärungen dürfen jederzeit
> korrigiert werden.

Werden in den Fragen japanische Schriftzeichen verwendet, zeigt der Browser sie mit der
Systemschrift an. Wer sie in der Quiz-Schrift haben möchte, führt
`python3 scripts/subset-fonts.py <Ordner mit den Original-Schriften>` aus (Anleitung im Skript).

## Lokal starten

Voraussetzung: [Node.js](https://nodejs.org) ab Version 20.

```bash
npm install
npm start          # → http://localhost:4173
```

### Testmodus

Zum Ausprobieren ganz unten auf der Seite auf den kleinen Link **„試 Testmodus“** tippen
(oder **`?test`** an die Adresse hängen, z. B. `https://<benutzername>.github.io/<repository>/?test`). Dann

- gibt es eigene Probe-Spielstände – die echten von Mama und Papa bleiben unberührt,
- lassen sich über den gelben Balken oben die **Lösungen einblenden**,
- führt „Spielstände“ zum Zurücksetzen und „Testmodus beenden“ zurück zur normalen Seite.

Daneben führt der kleine Link **„Spielstände“** zum Zurücksetzen der echten Spielstände
(mit Sicherheitsabfrage). Direkt geht es auch mit **`#/verwalten`** hinter der Adresse.

## Tests

```bash
npm test             # alles
npm run test:unit    # Spiellogik, Auswertung, Joker, Speichern, Fragenkatalog (Vitest)
npm run test:e2e     # Durchspielen im echten Browser, Desktop + Handy (Playwright)
```

Beim ersten Mal braucht Playwright einen Browser: `npx playwright install chromium`.

Die E2E-Tests lesen den echten Fragenkatalog und spielen ihn durch – sie funktionieren also
auch, nachdem die Beispielfragen ersetzt wurden. Bei jedem Push laufen alle Tests automatisch
auf GitHub (siehe `.github/workflows/ci.yml`).

## Veröffentlichen mit GitHub Pages

1. Auf GitHub im Repository: **Settings → Pages → Build and deployment → Source:
   „GitHub Actions“** auswählen.
2. **Settings → General → Default branch** auf `main` stellen. (GitHub Pages darf nur vom
   Standard-Branch aus veröffentlichen.)
3. Die Änderungen in den Branch `main` bringen (z. B. per Pull Request).
4. Bei jedem Push auf `main` laufen zuerst die Tests; sind sie grün, wird die Seite automatisch
   veröffentlicht – unter `https://<benutzername>.github.io/<repository>/`.

Die Seite ist für Suchmaschinen auf `noindex` gestellt. Der Link ist trotzdem für alle
erreichbar, die ihn kennen.

## Aufbau

```
index.html               Einstiegsseite
src/content/quiz.js      ← Einstellungen und Fragen
src/content/culture.js   ← Häppchen, Orakel, Sprüche, Namahage
src/core/                Spiellogik ohne Oberfläche (Auswertung, Joker, Duell, Speichern, Teilen, Abgleich)
src/ui/                  Ansichten und SVG-Illustrationen
src/styles/main.css      Gestaltung
src/app.js               Navigation (#/…) und Bedienung
assets/fonts/            Schriften (Shippori Mincho B1, Zen Kaku Gothic New – SIL Open Font License)
tests/unit/              Vitest
tests/e2e/               Playwright
scripts/                 lokaler Webserver, Schriften verkleinern
```

Frohe Weihnachten – und eine unvergessliche Reise nach Japan! 🗾

# 🌊 Das große Japan-Quiz

Ein Weihnachtsgeschenk zum Buch **„Japan: Einblicke in ein faszinierendes Land“** von Françoise Hauser.
Mama und Papa lesen das Buch zur Vorbereitung auf ihre Japan-Reise. Danach zeigen sie im Quiz,
wer es wirklich gelesen (und verstanden) hat. Am Ende entscheidet das große Duell, wer die
goldene Glückskatze bekommt.

Gestaltet ist alles im Stil klassischer japanischer Holzschnitte (Ukiyo-e), angelehnt an Hokusais
„Die große Welle vor Kanagawa“. Alle Grafiken sind selbst gezeichnete SVGs. Im Browser gibt es
keine externen Abhängigkeiten und keinen Server: Die Seite läuft komplett statisch, z. B. auf
GitHub Pages.

## Was das Quiz kann

- **Countdown bis zum Abflug** mit tickender Uhr und einem Torii-Pfad für die Lesezeit seit der
  Bescherung („272 Seiten ÷ 139 Tage = nur 2 Seiten am Tag“). Ab Heiligabend steht darunter, auf
  welcher Seite man nach Plan heute sein sollte („Lesetag 54 von 139: … etwa auf Seite 106“).
  Dazu kommt ein **Namahage**, der Dämon aus Oga, der nach Faulpelzen sucht. Er hat für jede
  Phase einen eigenen Spruch, auch für Heiligabend, Silvester, Neujahr, den Abflugtag und die
  Rückkehr. Anklicken lohnt sich, er grummelt zurück.
- **Japan zum Aufwärmen:** täglich wechselndes „Bohnenwissen“ (Mame-chishiki) mit zehn Häppchen
  passend zur Reiseroute (Tokyo, Hakone und Fuji, Kanazawa, Osaka, Koyasan, Kawayu Onsen, Kyoto),
  ein Reise-Orakel (Omikuji) zum Ziehen und nützliche Sätze für die Reise.
- **Spielerwahl:** Mama (Geisha) oder Papa (Samurai). Jede:r spielt das Quiz einmal, nach einem
  Ehrenwort: Buch und Internet bleiben zu.
- **Vier Fragetypen:** eine richtige Antwort, mehrere richtige Antworten (mit Teilpunkten),
  Zahl eingeben (mit Toleranz, z. B. ± 50 m; „ca. 3.700 m“ wird auch verstanden) und Wort
  eingeben (Groß-/Kleinschreibung egal, kleine Tippfehler werden verziehen).
- **Drei Joker, jeder einmal pro Quiz:**
  - **Katana** (50 : 50) streicht die Hälfte der falschen Antworten.
  - **Omikuji** (Orakel) zeigt einen Tipp (eigener `hint` oder automatisch erzeugt). Bei
    Jahreszahlen ist der Tipp ein Zeitraum von etwa 60 Jahren, bei kleinen Zahlen und
    Kommazahlen passt er sich der Größenordnung an.
  - **Daruma** (zweite Chance): Nach einer falschen Antwort darf man nochmal, es zählt der
    bessere der beiden Versuche.
- **Pausieren jederzeit, auch mit Gerätewechsel:** Der Fortschritt wird nach jedem Schritt
  gespeichert, im Browser und (mit Firebase) online. Wer später auf einem anderen Gerät die Seite
  öffnet und sich auswählt, macht genau dort weiter, inklusive Punkten und Jokern. Bei 53 Fragen
  (etwa 80 Minuten) kann man also gut zwei, drei Abende daraus machen. Nach jedem Kapitel schlägt
  das Quiz eine Pause vor (一休み Hitoyasumi), und wer zurückkommt, sieht, bei welcher Frage und
  in welchem Kapitel es weitergeht, aber keine Punkte. Die Spielzeit auf dem Ergebnis zählt nur
  die Zeit am Quiz, Pausen nicht.
- **Tokaido-Wanderung:** Über jeder Frage liegt der alte 東海道 Tokaido von 江戸 Edo nach 京都
  Kyoto, die Straße mit den 53 Stationen, die Hiroshige in Holzschnitten verewigt hat. Das Quiz hat
  genau 53 Fragen, also wandert das eigene Wappen mit jeder Frage eine Station weiter. Gelaufene
  Abschnitte zeigen grün, rot oder gold, wie es lief, im Hintergrund steht blass der Fuji. Kleine
  Rauten sind die Gasthäuser am Ende jedes Kapitels: Dort schlägt das Quiz die Pause vor
  („Rast im Gasthaus von Hara“). In Hakone erinnert ein Gruß an die echte Reise, und am Ende
  heißt es „Angekommen in Kyoto!“. Die Stationen stehen in `src/content/tokaido.js`. Bei einer
  anderen Zahl an Fragen verteilen sie sich gleichmäßig über den Weg.
- **Titel nach Punkten:** vom „Tourist mit Selfie-Stick“ bis zum „Großmeister“, jeweils mit
  kleiner Geschichte dazu (Shogune, die 47 Ronin, …).
- **Japanische Reaktionen:** „すごい！ Sugoi!“ bei richtigen Antworten, „惜しい！ Oshii!“ bei
  Teilpunkten und ein tröstendes Sprichwort (Kotowaza) bei falschen.
- **Das große Duell:** Wer mehr Punkte hat, gewinnt den *Goldenen Maneki-neko*, die andere
  Person bekommt einen *Daruma mit nur einem Auge*. Bei Gleichstand gewinnt, wer weniger Joker
  gebraucht hat. Ist auch das gleich, gibt es zwei Papierkraniche für beide.
- **Siegerehrung mit Trommelwirbel:** Sind beide fertig, bleiben Punkte und Sieger erst einmal
  verdeckt, auch auf der Startseite. Man tippt gemeinsam auf „Ergebnis enthüllen“, eine
  Taiko-Trommel wirbelt (der Ton wird im Browser erzeugt, Android-Handys brummen mit), dann
  zählen die Punkte hoch und Sieger und Preise erscheinen. Jedes Gerät merkt sich, dass schon
  enthüllt wurde. Spielt jemand neu, gibt es eine neue Enthüllung. Wer am Handy „Bewegung
  reduzieren“ eingestellt hat, sieht das Ergebnis sofort.
- **Punkte bleiben geheim:** Wer fertig ist, sieht gleich nach dem Spiel seine eigenen Punkte,
  später nur noch auf Knopfdruck („Ich bin Mama, zeig mir meine Punkte“). Startseite, Duell und
  der Ergebnis-Link im Familienchat verraten nichts. So weiß bis zum Trommelwirbel niemand, wer
  gewonnen hat.
- **Wer wusste was?** Nach der Siegerehrung: Welche Fragen wussten beide, welche nur Mama, nur
  Papa oder keiner? Dazu Balken nach Themen (`category`) und für jeden das Spezialgebiet, in dem
  der Vorsprung am größten war. Kapitel mit nur einer Frage (das Vorwort) zählen dafür nicht.
- **Urkunde (表彰状):** eine Ehrenurkunde zum Ausdrucken mit Name, Titel, Punkten, Preis, Datum
  und dem Stempel des Namahage. Bei Gleichstand gibt es eine gemeinsame. Sie liegt unter
  `#/urkunde` und lässt sich erst nach der Enthüllung öffnen.
- **Auflösung:** Erst wenn beide fertig sind (und die Siegerehrung enthüllt ist), wird
  angezeigt, wer welche Frage richtig hatte.
- **Für Handy und Computer:** große Tippflächen, die Aktionsleiste ist immer erreichbar, am
  Computer geht auch die Tastatur (1–4 bzw. A–D wählen, Enter bestätigt). Auch mit 53 Fragen
  passt der Weg noch aufs kleinste iPhone. Auf breiten Bildschirmen (ab 1024
  Pixel) stehen Joker und Knopf in einer Seitenleiste neben der Frage, kurze Antworten im
  2 × 2-Raster. So passt eine Frage am Laptop ohne Scrollen auf den Schirm.
- **Vorschau in WhatsApp:** Wird der Link verschickt, erscheint ein Bild mit der Welle und dem
  Titel. Auf dem Home-Bildschirm des iPhones bekommt die Seite ein eigenes Symbol.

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

### Spielen Mama und Papa auf verschiedenen Handys, sogar gleichzeitig?

Geht! Jede:r spielt im eigenen Browser. Ist die **automatische Siegerehrung** eingerichtet (siehe
unten), landet jedes fertige Ergebnis in einer kleinen Online-Datenbank. Jedes Handy schaut dort
beim Öffnen nach und, solange das Duell noch offen ist, alle paar Sekunden noch einmal. Sobald
beide fertig sind, erscheint die **Siegerehrung** (Hauptpreis, Trostpreis oder bei Gleichstand
etwas für beide) auf beiden Handys von selbst. Die einzelnen Antworten bleiben dabei geheim:
Übertragen wird nur, was auch im Ergebnis-Link steckt (Punkte, richtig/falsch pro Frage, Joker,
Dauer).

Ohne Datenbank (oder ohne Internet) geht es per Link: Auf der Ergebnisseite gibt es den Kasten
**„Ergebnis verschicken“** mit „Per WhatsApp senden“ und „Link kopieren“. Wer den Link des anderen
öffnet, hat beide Ergebnisse und damit die Siegerehrung.

Der Link ist außerdem die **Sicherung**: Browser (vor allem Safari) räumen Daten von Seiten, die
lange nicht besucht wurden, manchmal auf. Öffnet man dann den eigenen Link aus dem Chat, ist das
Ergebnis wieder da.

### Automatische Siegerehrung einrichten (Firebase, kostenlos)

1. Auf [console.firebase.google.com](https://console.firebase.google.com) ein Projekt anlegen
   (z. B. „japan-quiz“, Google Analytics braucht es nicht) oder ein vorhandenes nehmen.
2. Links **Build → Realtime Database → Datenbank erstellen**, Standort **Belgien (europe-west1)**,
   „Im gesperrten Modus starten“.
3. Im Tab **Regeln** den Inhalt von [`firebase.rules.json`](firebase.rules.json) einfügen und
   **Veröffentlichen** (hat die Datenbank schon Regeln, nur den Block `"japanQuiz"` dazunehmen).
   Heißen die Spieler anders als `mama`/`papa`, dort anpassen. Ein Test passt darauf auf.
4. Die Adresse der Datenbank (steht über den Daten, z. B.
   `https://japan-quiz-default-rtdb.europe-west1.firebasedatabase.app`) in `src/content/quiz.js`
   bei `onlineDuel` eintragen. Die Adresse ist nicht geheim.
5. Prüfen: `npm run check:firebase` testet gegen die echte Datenbank, ob Lesen und Schreiben
   klappen und alles andere abgewiesen wird (nur im Bereich des Testmodus).

Gut zu wissen:

- Der **Testmodus** nutzt online einen eigenen Bereich (`japanQuiz/test`). Dort kann man den
  Abgleich mit zwei Handys gefahrlos ausprobieren.
- `npm run check:firebase -- --duell` zeigt, was im Bereich der **echten** Spielstände liegt
  (wer, wie viele Punkte oder wie weit mitten im Quiz, wann, und ob es zu den aktuellen Fragen
  passt).
  `npm run check:firebase -- --leeren` leert diesen Bereich. Das ist vor der Übergabe wichtig,
  falls man selbst einmal ohne Testmodus gespielt hat: Sonst sähe das Handy von Mama oder Papa
  beim ersten Öffnen schon ein „fertiges“ Ergebnis. Geleert wird mit einem Merkzettel
  „zurückgesetzt“, damit auch ein Gerät, auf dem schon gespielt wurde, seinen alten Stand
  verwirft, statt ihn wieder hochzuladen.
- **Zurücksetzen** gilt auch online und für die anderen Geräte: Online bleibt ein Merkzettel
  „zurückgesetzt“ liegen. Ein anderes Gerät, auf dem schon gespielt wurde, verwirft seinen
  älteren Stand beim nächsten Abgleich, statt ihn wieder hochzuladen.
- Ändert sich der Fragenkatalog, passen alte Ergebnisse nicht mehr und werden ignoriert.
- Zwei Geräte überschreiben sich nie gegenseitig: Hochgeladen wird beim Beenden des Quiz und
  sonst nur, wenn online noch nichts oder nur ein älteres Ergebnis liegt (z. B. nach einem
  Zurücksetzen ohne Internet). Und wer gerade selbst spielt, wird nicht überschrieben.
- **Weiterspielen auf einem anderen Gerät:** Mitten im Quiz liegt online der Spielstand (am
  selben Platz, an dem später das Ergebnis landet, die Regeln bleiben also gleich). Es gewinnt
  immer der Stand, der weiter ist. Geholt wird er erst, wenn sich jemand auf dem Gerät auswählt.
  So sieht Mama auf ihrem Handy nicht nebenbei, wie weit Papa gerade ist. Wer sich auswählt,
  wird nicht geprüft: Tippt jemand auf den falschen Namen, spielt er eben für den anderen weiter.

Spielen beide nacheinander auf **einem** Gerät, ist auch das kein Problem, selbst wenn die Seite
in zwei Tabs offen ist: Jeder Tab übernimmt den neuesten Spielstand, sobald man zu ihm zurückkehrt.

## Fragen eintragen

Alle Inhalte stehen in **[`src/content/quiz.js`](src/content/quiz.js)**: Einstellungen
(Spielernamen, Wappen, Widmung, Punkte) und die Fragen zum Buch, in der Reihenfolge des Buchs.
Es sind 53 Fragen, eine pro Station des Tokaido.

**Countdown:** `departureDate: '2027-05-13'` ist der Abflug (gern auch mit Uhrzeit:
`'2027-05-13T10:30'`), `returnDate: '2027-05-30'` die Rückkehr (bis dahin wünscht die Seite
„gute Reise“, erst danach heißt es „willkommen zurück“), `giftDate` die Bescherung, ab der die Lesezeit läuft, `book.pages`
die Seitenzahl für „X Seiten am Tag“. `book.cover` ist das kleine Buchbild neben der Welle
(`assets/book-cover.jpg`, weglassen geht auch).

Häppchen, Orakel, Reisesätze, Sprichwörter und die Sprüche des Namahage stehen in
**[`src/content/culture.js`](src/content/culture.js)**. Dort darf man nach Herzenslust ergänzen,
nur verraten darf nichts davon eine Quizfrage: Häppchen und Orakel stehen schon vor dem Quiz auf
der Startseite.

```js
{
  id: 'fuji-hoehe',          // eindeutig, nur a–z, 0–9 und -
  type: 'number',            // single | multiple | number | text
  category: 'Natur',         // optional, z. B. das Kapitel im Buch (für „Wer wusste was?“)
  question: 'Wie hoch ist der Fuji?',
  answer: 3776,
  tolerance: 50,             // nur bei number: ± 50 zählt als richtig
  unit: 'm',                 // nur bei number
  hint: 'Knapp unter 4.000 Metern.',       // optional, für den Omikuji-Joker
  explanation: 'Der Fuji ist ein Vulkan …', // optional, wird nach dem Antworten gezeigt
  page: 42,                  // optional, Seite im Buch („Nachzulesen im Buch auf Seite 42“)
}
```

Bei `single` ist `answer` der Text der richtigen Antwort, bei `multiple` eine Liste
(`['Kyoto', 'Nara']`, mindestens zwei richtige und eine falsche), bei `text` ein Wort oder eine
Liste erlaubter Schreibweisen.
Alle Felder sind oben in der Datei ausführlich erklärt.

**Tippfehler fallen sofort auf:** Stimmt etwas nicht (z. B. die richtige Antwort fehlt in den
Optionen), zeigt die Webseite statt des Quiz eine Liste der Probleme, und die automatischen
Tests auf GitHub schlagen fehl.

> Wichtig: Nachdem Mama oder Papa angefangen haben, die `id`s der Fragen nicht mehr ändern und
> keine Fragen mehr hinzufügen oder löschen. Darüber werden die Antworten gespeichert, und die
> Ergebnisse von Mama und Papa müssen zu denselben Fragen gehören. Ändert sich die Liste der
> Fragen trotzdem, fangen alle Spielstände von vorne an. Das ist Absicht: So bleibt kein
> Ergebnis zu alten Fragen hängen. Texte, Tipps und Erklärungen dürfen jederzeit
> korrigiert werden.

Werden in den Fragen neue japanische Schriftzeichen verwendet, zeigt der Browser sie mit der
Systemschrift an, und ein Test meldet die fehlenden Zeichen. Dann einmal
`python3 scripts/subset-fonts.py` ausführen (Anleitung im Skript). Es lädt die
Original-Schriften beim ersten Mal selbst und liest auch die Weihnachtskarte mit.

**Fragen aus Fotos vom Buch:** Wie Claude aus Fotos der Buchseiten Fragen macht (Ablauf,
Mischung der Fragetypen, gute falsche Antworten, Erklärungen mit Kultur-Häppchen, passende
Joker), steht in [`CLAUDE.md`](CLAUDE.md). Was sich davon prüfen lässt, prüft `npm test` mit,
sobald die echten Fragen eine Seitenzahl haben. `npm run check:fragen` zeigt alle Fragen auf
einen Blick, dazu Hinweise.

## Weihnachtskarte

[`karte.html`](karte.html) ist eine Karte im selben Stil (DIN A5, mit Schnittmarken auf A4): die
Welle, „Mama gegen Papa“, ein QR-Code zur Seite und drei Schritte zum Mitlesen. Das Lesepensum
(„nur 2 Seiten am Tag“) rechnet sie selbst aus `quiz.js` aus. Veröffentlicht liegt sie unter
`…/karte.html`, dort hilft ein Knopf beim Drucken.

- `npm run images` erzeugt `Weihnachtskarte.pdf` (druckfertig, wird nicht ins Repository
  übernommen) und dazu die Vorschau `assets/og.jpg` für WhatsApp und das iPhone-Symbol
  `assets/apple-touch-icon.png`.
- Dazu kommt `Weihnachtskarte-A4.pdf`: dieselbe Karte groß auf der ganzen A4-Seite, alles
  gleichmäßig auf 130 % vergrößert (192 × 273 mm). Rundum bleibt ein weißer Rand von 9 bis
  12 mm, den jeder Drucker schafft. Im Browser: `karte.html?a4`.
- Der QR-Code `assets/qr.svg` entsteht mit `python3 scripts/make-qr.py` (vorher
  `pip install segno`). Ändert sich die Adresse der Seite, einfach neu erzeugen.

## Lokal starten

Voraussetzung: [Node.js](https://nodejs.org) ab Version 20.

```bash
npm install
npm start          # → http://localhost:4173
```

### Testmodus

Zum Ausprobieren ganz unten auf der Seite auf den kleinen Link **„試 Testmodus“** tippen
(oder **`?test`** an die Adresse hängen, z. B. `https://<benutzername>.github.io/<repository>/?test`). Dann

- gibt es eigene Probe-Spielstände, die echten von Mama und Papa bleiben unberührt,
- lassen sich über den gelben Balken oben die **Lösungen einblenden**,
- führt „Spielstände“ zum Zurücksetzen und „Testmodus beenden“ zurück zur normalen Seite.

Daneben führt der kleine Link **„Spielstände“** zum Zurücksetzen der echten Spielstände
(mit Sicherheitsabfrage). Direkt geht es auch mit **`#/verwalten`** hinter der Adresse.

## Tests

```bash
npm test             # alles
npm run test:unit    # Spiellogik, Auswertung, Joker, Duell, Speichern, Fragenkatalog (Vitest)
npm run check:fragen # Übersicht aller Fragen und Hinweise zu den Fragenregeln
npm run test:e2e     # Durchspielen im echten Browser, Desktop + Handy (Playwright)
```

Beim ersten Mal braucht Playwright einen Browser: `npx playwright install chromium`.

Die E2E-Tests lesen den echten Fragenkatalog und spielen ihn durch. Ein paar davon brauchen
mindestens zwei oder drei Fragen und werden übersprungen, solange es weniger gibt. Bei jedem Push laufen alle Tests automatisch
auf GitHub (siehe `.github/workflows/ci.yml`).

## Veröffentlichen mit GitHub Pages

1. Auf GitHub im Repository: **Settings → Pages → Build and deployment → Source:
   „GitHub Actions“** auswählen.
2. **Settings → General → Default branch** auf `main` stellen. (GitHub Pages darf nur vom
   Standard-Branch aus veröffentlichen.)
3. Die Änderungen in den Branch `main` bringen (z. B. per Pull Request).
4. Bei jedem Push auf `main` laufen zuerst die Tests. Sind sie grün, wird die Seite automatisch
   veröffentlicht, unter `https://<benutzername>.github.io/<repository>/`.

Die Seite ist für Suchmaschinen auf `noindex` gestellt. Der Link ist trotzdem für alle
erreichbar, die ihn kennen.

## Aufbau

```
index.html               Einstiegsseite
karte.html               Weihnachtskarte mit QR-Code (src/karte.js, src/styles/karte.css)
src/content/quiz.js      ← Einstellungen und Fragen
src/content/culture.js   ← Häppchen, Orakel, Sprüche, Namahage
src/core/                Spiellogik ohne Oberfläche (Auswertung, Joker, Duell, Speichern, Teilen, Abgleich)
src/ui/                  Ansichten, SVG-Illustrationen und der Trommelwirbel
src/styles/main.css      Gestaltung
src/app.js               Navigation (#/…) und Bedienung
assets/                  Schriften (Shippori Mincho B1, Zen Kaku Gothic New, SIL Open Font License),
                         Buchbild, Vorschaubild, iPhone-Symbol, QR-Code
tests/unit/              Vitest
tests/e2e/               Playwright
scripts/                 lokaler Webserver, Schriften verkleinern, Firebase prüfen,
                         Bilder und Karte erzeugen, QR-Code erzeugen
```

Frohe Weihnachten und eine unvergessliche Reise nach Japan! 🗾

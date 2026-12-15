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

- **Spielerwahl:** Mama oder Papa – jede:r spielt das Quiz einmal.
- **Vier Fragetypen:** eine richtige Antwort, mehrere richtige Antworten, Zahl eingeben
  (mit Toleranz, z. B. ± 50 m) und Wort eingeben (Groß-/Kleinschreibung egal).
- **Drei Joker, jeder einmal pro Quiz:**
  - **Katana** (50 : 50) – streicht die Hälfte der falschen Antworten.
  - **Omikuji** (Orakel) – zeigt einen Tipp.
  - **Daruma** (zweite Chance) – nach einer falschen Antwort darf man nochmal.
- **Pausieren jederzeit:** Der Fortschritt wird im Browser gespeichert.
- **Titel nach Punkten:** vom „Tourist mit Selfie-Stick“ bis zum „Großmeister“.
- **Das große Duell:** Wer mehr Punkte hat, gewinnt den *Goldenen Maneki-neko*, die andere
  Person bekommt einen *Daruma mit nur einem Auge*. Bei Gleichstand gewinnt, wer weniger Joker
  gebraucht hat – sonst gibt es zwei Papierkraniche für beide.
- **Auflösung:** Erst wenn beide fertig sind, wird angezeigt, wer welche Frage richtig hatte.
- **Für Handy und Computer:** große Tippflächen, Aktionsleiste immer erreichbar, Tastatur-
  bedienung am Computer (1–4 bzw. A–D wählen, Enter bestätigt).

### Spielen Mama und Papa auf verschiedenen Handys?

Die Spielstände liegen im jeweiligen Browser. Nach dem Quiz gibt es deshalb den Knopf
**„Ergebnis an … senden“**: Er erzeugt einen Link (per WhatsApp, SMS, E-Mail verschicken).
Wer ihn öffnet, hat das Ergebnis im Duell – die einzelnen Antworten bleiben dabei geheim.
Damit beide die Siegerehrung sehen, schickt am besten jede:r dem anderen den Link.

## Fragen eintragen

Alle Inhalte stehen in **[`src/content/quiz.js`](src/content/quiz.js)** – Einstellungen
(Spielernamen, Widmung, Abflugdatum für den Countdown, Punkte) und die Fragen. Dort sind zehn
Beispielfragen drin, die alle Fragetypen zeigen; sie werden durch die Fragen zum Buch ersetzt.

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

> Wichtig: Nachdem Mama oder Papa angefangen haben, die `id`s der Fragen nicht mehr ändern –
> darüber werden die Antworten gespeichert. Texte, Tipps und Erklärungen dürfen jederzeit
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

Zum Ausprobieren gibt es unten auf der Seite **„Spielstände verwalten“** – dort lassen sich
Mama, Papa oder alles zurücksetzen, bevor das Quiz verschenkt wird.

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
2. Die Änderungen in den Branch `main` bringen (z. B. per Pull Request).
3. Bei jedem Push auf `main` laufen zuerst die Tests; sind sie grün, wird die Seite automatisch
   veröffentlicht – unter `https://<benutzername>.github.io/<repository>/`.

Die Seite ist für Suchmaschinen auf `noindex` gestellt. Der Link ist trotzdem für alle
erreichbar, die ihn kennen.

## Aufbau

```
index.html               Einstiegsseite
src/content/quiz.js      ← Einstellungen und Fragen
src/core/                Spiellogik ohne Oberfläche (Auswertung, Joker, Duell, Speichern, Teilen)
src/ui/                  Ansichten und SVG-Illustrationen
src/styles/main.css      Gestaltung
src/app.js               Navigation (#/…) und Bedienung
assets/fonts/            Schriften (Shippori Mincho B1, Zen Kaku Gothic New – SIL Open Font License)
tests/unit/              Vitest
tests/e2e/               Playwright
scripts/                 lokaler Webserver, Schriften verkleinern
```

Frohe Weihnachten – und eine unvergessliche Reise nach Japan! 🗾

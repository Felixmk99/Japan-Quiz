// ╔══════════════════════════════════════════════════════════════════════╗
// ║  DAS QUIZ – Einstellungen und Fragen                                   ║
// ║  Nur diese Datei muss man anfassen, um das Quiz mit Inhalt zu füllen. ║
// ╚══════════════════════════════════════════════════════════════════════╝
//
// Nach jeder Änderung prüft `npm test` (und GitHub automatisch), ob alles
// zusammenpasst. Fehler in dieser Datei werden außerdem direkt auf der
// Webseite angezeigt, statt dass das Quiz startet.
//
// FRAGETYPEN
// ──────────
// single    Eine Antwort ist richtig.
//           answer: 'Text der richtigen Antwort' (genau wie in options)
// multiple  Mehrere Antworten sind richtig.
//           answer: ['Antwort A', 'Antwort C']
//           Volle Punkte für genau die richtigen. Sonst Teilpunkte:
//           (richtig gewählte − falsch gewählte) ÷ Anzahl richtiger Antworten.
//           Beispiel 3 richtige: 2 davon erwischt, nichts Falsches → 7 von 10.
//           Wer einfach alles ankreuzt, bekommt also kaum etwas.
// number    Man tippt eine Zahl ein.
//           answer: 3776, optional tolerance: 50 (± 50 zählt noch als richtig)
//           und unit: 'm' (wird neben dem Eingabefeld angezeigt)
// text      Man tippt ein Wort ein. Groß-/Kleinschreibung, Akzente und
//           Bindestriche sind egal, kleine Tippfehler auch (ab 5 Buchstaben
//           1 Fehler, ab 9 Buchstaben 2 Fehler).
//           answer: 'Shinkansen' oder eine Liste erlaubter Schreibweisen
//           typos: false schaltet die Tippfehler-Toleranz für diese Frage ab.
//
// Zahlen dürfen wie gewohnt eingetippt werden: "3776", "3.776",
// "ca. 3.700 m" oder "14 Millionen", alles wird verstanden.
// Große Zahlen also einfach ausschreiben (answer: 14000000). Oder in der
// Einheit fragen: unit: 'Mio.' mit answer: 14, dann zählt "14" als richtig.
//
// OPTIONALE FELDER (für alle Typen)
// ─────────────────────────────────
// category     kleine Überschrift, z. B. ein Kapitel aus dem Buch
// points       Punkte für diese Frage (sonst gilt pointsPerQuestion)
// hint         Tipp für den Omikuji-Joker. Ohne hint erzeugt das Quiz selbst
//              einen (Zahlenbereich, Anfangsbuchstabe, Anzahl richtiger
//              Antworten bzw. bei single eine Antwort, die es nicht ist).
//              Eine ganze Zahl zwischen 1000 und heute ohne unit hält das
//              Orakel für eine Jahreszahl und nennt etwa 60 Jahre Spielraum.
//              Ist es keine (z. B. 1600 Tempel), einfach unit angeben.
// explanation  Wird nach dem Antworten angezeigt („Wusstest du …?“).
// page         Seite im Buch, auf der die Antwort steht. Wird nach dem
//              Antworten und in der Auflösung gezeigt („Nachzulesen im Buch
//              auf Seite 42“), damit man es nachschlagen kann.
// image        Pfad zu einem Bild, z. B. 'assets/img/fuji.jpg'
// shuffle      false = Antworten nicht mischen (z. B. bei „Alle genannten“)
//
// WICHTIG: Jede Frage braucht eine eindeutige id (nur a–z, 0–9 und -).
// Über die id wird der Spielstand gespeichert – also nach dem Start des
// Quiz die ids nicht mehr ändern. Und: Sobald jemand ernsthaft gespielt
// hat, keine Fragen mehr hinzufügen oder löschen. Sonst passen die
// Ergebnisse von Mama und Papa nicht mehr zusammen, und alle Spielstände
// fangen von vorne an (so bleiben keine Ergebnisse zu alten Fragen hängen).

export default {
  title: 'Das große Japan-Quiz',
  book: {
    title: 'Japan: Einblicke in ein faszinierendes Land',
    author: 'Françoise Hauser',
    pages: 272, // für „nur X Seiten am Tag“ beim Countdown
    cover: 'assets/book-cover.jpg', // kleines Bild vom Buch oben auf der Startseite (oder weglassen)
  },
  intro:
    'Ihr habt das Buch gelesen? Dann zeigt, wer von euch der wahre Japan-Kenner ist.',
  dedication: 'Frohe Weihnachten und eine unvergessliche Reise nach Japan!',

  // Countdown auf der Startseite (JJJJ-MM-TT, Uhrzeit optional: '2027-05-12T10:30').
  // departureDate = Abflug (null = kein Countdown), giftDate = Bescherung,
  // ab da läuft der Lese-Fortschritt.
  departureDate: '2027-05-12', // Abflug nach Japan
  giftDate: '2026-12-24',

  // Automatische Siegerehrung, wenn Mama und Papa auf verschiedenen Handys spielen:
  // Adresse der Firebase Realtime Database (Einrichtung siehe README).
  // null = aus – dann schickt man sich die Ergebnisse per Link.
  onlineDuel: 'https://japan-quiz-81c57-default-rtdb.europe-west1.firebasedatabase.app',

  pointsPerQuestion: 10,
  shuffleOptions: true,
  jokers: ['katana', 'omikuji', 'daruma'],

  // crest = Wappen: 'geisha' und 'samurai' (Porträts) oder die klassischen
  // Kamon 'sakura' (Kirschblüte), 'fuji', 'nami' (Welle) und 'sensu' (Fächer)
  players: [
    { id: 'mama', name: 'Mama', crest: 'geisha' },
    { id: 'papa', name: 'Papa', crest: 'samurai' },
  ],

  // ─── FRAGEN ZUM BUCH – Reihenfolge wie im Buch ───────────────────────
  questions: [
    {
      id: 'karte-kyushu',
      type: 'single',
      category: '(K)Ein Vorwort',
      page: 6,
      question:
        'Erster Blick auf die Karte vorn im Buch: Auf welcher Insel liegen Nagasaki, Kumamoto und Kagoshima?',
      options: ['Kyushu', 'Shikoku', 'Honshu', 'Okinawa'],
      answer: 'Kyushu',
      hint: 'Es ist eine der vier großen Hauptinseln, und laut Karte steht dort auch der Vulkan Aso.',
      explanation:
        '九州 Kyushu heißt wörtlich „neun Provinzen“, so viele alte Provinzen lagen dort einmal. Nagasaki war über 200 Jahre lang Japans einziges Tor nach Europa. Reisetipp: Von Osaka seid ihr mit dem Shinkansen in rund zweieinhalb Stunden in Fukuoka.',
    },
  ],
};

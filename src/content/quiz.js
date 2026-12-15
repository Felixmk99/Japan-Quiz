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
// multiple  Mehrere Antworten sind richtig. Punkte gibt es nur, wenn alle
//           richtigen (und keine falschen) gewählt wurden.
//           answer: ['Antwort A', 'Antwort C']
// number    Man tippt eine Zahl ein.
//           answer: 3776, optional tolerance: 50 (± 50 zählt noch als richtig)
//           und unit: 'm' (wird neben dem Eingabefeld angezeigt)
// text      Man tippt ein Wort ein. Groß-/Kleinschreibung, Akzente und
//           Bindestriche sind egal.
//           answer: 'Shinkansen' oder eine Liste erlaubter Schreibweisen
//
// OPTIONALE FELDER (für alle Typen)
// ─────────────────────────────────
// category     kleine Überschrift, z. B. ein Kapitel aus dem Buch
// points       Punkte für diese Frage (sonst gilt pointsPerQuestion)
// hint         Tipp für den Omikuji-Joker. Ohne hint erzeugt das Quiz bei
//              number-, text- und multiple-Fragen selbst einen Tipp; bei
//              single-Fragen ist der Joker ohne hint nicht verfügbar.
// explanation  Wird nach dem Antworten angezeigt („Wusstest du …?“),
//              z. B. mit Seitenzahl aus dem Buch.
// image        Pfad zu einem Bild, z. B. 'assets/img/fuji.jpg'
// shuffle      false = Antworten nicht mischen (z. B. bei „Alle genannten“)
//
// WICHTIG: Jede Frage braucht eine eindeutige id (nur a–z, 0–9 und -).
// Über die id wird der Spielstand gespeichert – also nach dem Start des
// Quiz die ids nicht mehr ändern.

export default {
  title: 'Das große Japan-Quiz',
  book: {
    title: 'Japan: Einblicke in ein faszinierendes Land',
    author: 'Françoise Hauser',
  },
  intro:
    'Ihr habt das Buch gelesen? Dann zeigt, was hängen geblieben ist – und wer von euch beiden der wahre Japan-Kenner ist.',
  dedication: 'Frohe Weihnachten – und eine unvergessliche Reise nach Japan!',

  // Datum des Abflugs (JJJJ-MM-TT) für den Countdown auf der Startseite – oder null.
  departureDate: null,

  pointsPerQuestion: 10,
  shuffleOptions: true,
  jokers: ['katana', 'omikuji', 'daruma'],

  // crest = Familienwappen: 'sakura' (Kirschblüte), 'fuji', 'nami' (Welle) oder 'sensu' (Fächer)
  players: [
    { id: 'mama', name: 'Mama', crest: 'sakura' },
    { id: 'papa', name: 'Papa', crest: 'fuji' },
  ],

  // ─── BEISPIELFRAGEN – bitte durch Fragen zum Buch ersetzen ─────────────
  questions: [
    {
      id: 'torii',
      type: 'single',
      category: 'Religion & Tradition',
      question: 'Wie heißt das Tor am Eingang eines Shinto-Schreins?',
      options: ['Torii', 'Pagode', 'Tatami', 'Shoji'],
      answer: 'Torii',
      hint: 'Der Name klingt fast wie das deutsche Wort dafür.',
      explanation:
        'Ein Torii markiert den Übergang von der Alltagswelt in den heiligen Bereich. Berühmt sind die Tausenden roten Torii am Fushimi-Inari-Schrein in Kyoto.',
    },
    {
      id: 'alte-hauptstaedte',
      type: 'multiple',
      category: 'Geschichte',
      question: 'Welche dieser Städte waren früher einmal Kaiserstadt und Hauptstadt Japans?',
      options: ['Kyoto', 'Nara', 'Sapporo', 'Hiroshima'],
      answer: ['Kyoto', 'Nara'],
      explanation:
        'Ab 710 war Nara die Hauptstadt, ab 794 dann Kyoto – über tausend Jahre lang. Erst 1869 zog der Kaiser nach Tokio.',
    },
    {
      id: 'fuji-hoehe',
      type: 'number',
      category: 'Natur',
      question: 'Wie hoch ist der Fuji?',
      answer: 3776,
      tolerance: 50,
      unit: 'm',
      explanation:
        'Mit 3.776 Metern ist der Fuji der höchste Berg Japans – ein Vulkan, der zuletzt 1707 ausgebrochen ist.',
    },
    {
      id: 'itadakimasu',
      type: 'single',
      category: 'Essen & Etikette',
      question: 'Was sagt man in Japan, bevor man mit dem Essen beginnt?',
      options: ['Itadakimasu', 'Kanpai', 'Sayonara', 'Sumimasen'],
      answer: 'Itadakimasu',
      hint: 'Es ist das längste der vier Wörter.',
      explanation:
        '„Itadakimasu“ heißt etwa „Ich empfange dankbar“. Nach dem Essen sagt man „Gochisosama deshita“ – und „Kanpai“ ist übrigens „Prost!“.',
    },
    {
      id: 'shinkansen',
      type: 'text',
      category: 'Unterwegs',
      question: 'Wie heißt der berühmte japanische Hochgeschwindigkeitszug?',
      answer: ['Shinkansen', 'Bullet Train'],
      explanation:
        'Der Shinkansen fährt seit 1964 und ist für seine Pünktlichkeit berühmt: Verspätungen werden dort in Sekunden gemessen.',
    },
    {
      id: 'praefekturen',
      type: 'number',
      category: 'Land & Leute',
      question: 'In wie viele Präfekturen ist Japan eingeteilt?',
      answer: 47,
      explanation: 'Japan hat 47 Präfekturen – von Hokkaido im Norden bis Okinawa im Süden.',
    },
    {
      id: 'grosse-welle',
      type: 'single',
      category: 'Kunst',
      question: 'Wer schuf den berühmten Holzschnitt „Die große Welle vor Kanagawa“, der diese Seite schmückt?',
      options: ['Katsushika Hokusai', 'Utagawa Hiroshige', 'Kitagawa Utamaro', 'Toshusai Sharaku'],
      answer: 'Katsushika Hokusai',
      hint: 'Der Künstler nannte sich im Alter „der vom Malen besessene alte Mann“.',
      explanation:
        'Hokusai schuf die Welle um 1831 für seine Serie „36 Ansichten des Berges Fuji“. Schaut genau hin: Der Fuji ist ganz klein im Hintergrund zu sehen.',
    },
    {
      id: 'reisgerichte',
      type: 'multiple',
      category: 'Essen & Etikette',
      question: 'Welche dieser Speisen bestehen hauptsächlich aus Reis?',
      options: ['Sushi', 'Onigiri', 'Mochi', 'Udon', 'Tempura'],
      answer: ['Sushi', 'Onigiri', 'Mochi'],
      explanation:
        'Onigiri sind Reisbällchen, Mochi wird aus Klebreis gestampft und Sushi ist ohne Reis kein Sushi. Udon sind Weizennudeln, Tempura ist Frittiertes im Teigmantel.',
    },
    {
      id: 'trinkgeld',
      type: 'single',
      category: 'Essen & Etikette',
      question: 'Wie hält man es in Japan mit dem Trinkgeld im Restaurant?',
      options: ['Man gibt keins', 'Man rundet auf', '10 % sind üblich', 'Man lässt eine Münze auf dem Teller'],
      answer: 'Man gibt keins',
      hint: 'Guter Service gilt in Japan als selbstverständlich.',
      explanation:
        'Trinkgeld ist in Japan unüblich und kann sogar für Verwirrung sorgen – oft läuft man euch dann mit dem Geld hinterher.',
    },
    {
      id: 'waehrung',
      type: 'text',
      category: 'Unterwegs',
      question: 'Wie heißt die japanische Währung?',
      answer: ['Yen', 'Japanischer Yen', 'En'],
      explanation: 'Mit Yen bezahlt man in Japan – Bargeld ist dort übrigens noch immer sehr beliebt.',
    },
  ],
};

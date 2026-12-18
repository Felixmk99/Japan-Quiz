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
    {
      id: 'bahnhof-melodie',
      type: 'single',
      category: 'In die Vollen – nur in Japan',
      page: 11,
      question:
        'Volle U-Bahn in Tokyo: Alle starren aufs Handy und springen trotzdem genau an ihrer Station auf. Woran merken sie laut Buch, wo sie sind?',
      options: [
        'An der eigenen Melodie jeder Station',
        'An der Farbe des Lichts im Waggon',
        'Am Vibrationsalarm einer Bahn-App',
        'Am Duft, den jede Station verströmt',
      ],
      answer: 'An der eigenen Melodie jeder Station',
      hint: 'Laut Buch wachen davon sogar Schlafende genau an ihrer Station auf.',
      explanation:
        'Die 発車メロディー Hassha-Merodi heißt wörtlich „Abfahrtsmelodie“. Jede Station hat ihren eigenen kurzen Jingle, große wie Shinjuku je nach Gleis sogar mehrere. Reisetipp: Am Bahnhof Takadanobaba an der Yamanote-Linie erklingt die Titelmelodie von Astro Boy.',
    },
    {
      id: 'kumamon',
      type: 'text',
      category: 'In die Vollen – nur in Japan',
      page: 14,
      question:
        'Bei einer Pressekonferenz meldete der Gouverneur von Kumamoto sein Bären-Maskottchen als vermisst, es hatte keine Lust mehr auf Flyer-Verteilen. Wie heißt der Bär?',
      answer: ['Kumamon'],
      explanation:
        'Natürlich tauchte くまモン Kumamon schnell wieder auf und ist seitdem ein Star: frech, manchmal faul, ein bisschen zu dick, aber immer lieb. Schon im Stadtnamen 熊本 Kumamoto steckt das Zeichen 熊 kuma, Bär. Reisetipp: Im Kumamon Square in Kumamoto tritt er regelmäßig auf.',
    },
    {
      id: 'kawaii',
      type: 'text',
      category: 'In die Vollen – nur in Japan',
      page: 15,
      question:
        'Ob Maskottchen, Kleidung oder Werbung: In Japan muss vieles niedlich sein. Wie heißt das japanische Wort für „süß“ oder „goldig“?',
      answer: ['Kawaii', 'Kawai'],
      explanation:
        'かわいい Kawaii heißt wörtlich ungefähr „kann man liebhaben“ und ist laut Buch ein ganzes Lebensgefühl. Rund 3000 goldige Maskottchen gibt es im Land, sogar der Online-Auftritt des Finanzamts hat eins. Reisetipp: Die Takeshita-Straße in Harajuku ist Kawaii pur.',
    },
    {
      id: 'kirschbaum-alter',
      type: 'number',
      category: 'In die Vollen – nur in Japan',
      page: 17,
      question:
        'Am Jissoji-Tempel in Yamanashi blüht jedes Frühjahr der Kirschbaum Jindai Zakura. Wie alt ist er laut Buch?',
      answer: 2000,
      tolerance: 20,
      unit: 'Jahre',
      hint: 'Er soll schon geblüht haben, als in Rom die ersten Kaiser herrschten.',
      explanation:
        'Der 神代桜 Jindai Zakura, „Kirschbaum aus dem Zeitalter der Götter“, ist wohl der älteste der Welt. Die Blüte selbst hält nur sieben bis zehn Tage, und genau das ist ihr Zauber: 物の哀れ Mono no aware, die Schönheit des Vergänglichen. Reisetipp: Mitte Mai ist die Kirschblüte meist vorbei, dafür blühen dann die Azaleen.',
    },
    {
      id: 'tokyo-geraeusche',
      type: 'multiple',
      category: 'In die Vollen – nur in Japan',
      page: 21,
      question: 'Tokyo ist laut Buch laut und erstaunlich leise zugleich. Welche dieser Geräusche hört ihr dort?',
      options: ['Zwitschernde Ampeln', 'Ratternde S-Bahnen', 'Laute Telefonate in der U-Bahn', 'Knatternde Auspuffe'],
      answer: ['Zwitschernde Ampeln', 'Ratternde S-Bahnen'],
      explanation:
        'Den Krach machen Verkehr und Technik, die Menschen sind leise: Laut telefonieren oder herumgrölen gilt als rücksichtslos. Das Zwitschern der Ampeln hilft übrigens Blinden über die Straße. Reisetipp: Stellt das Handy in der Bahn auf „Manner Mode“ (マナーモード), so heißt dort der Lautlos-Modus.',
    },
    {
      id: 'pachinko-gewinn',
      type: 'single',
      category: 'In die Vollen – nur in Japan',
      page: 25,
      question:
        'Pachinko-Salons dürfen per Gesetz kein Bargeld auszahlen. Wie kommen Gewinner laut Buch trotzdem an Geld?',
      options: [
        'Ein Laden nebenan kauft die Preise an',
        'Ein Kaufhaus löst Gutscheine dafür ein',
        'Ein Händler kauft die Kugeln online an',
        'Eine Lotterie zahlt den Gewinn aus',
      ],
      answer: 'Ein Laden nebenan kauft die Preise an',
      hint: 'Erst tauscht man an der Theke gegen Süßigkeiten, Plüschtiere oder Elektrogeräte.',
      explanation:
        'Offiziell gibt es nur Sachpreise. Die kauft ein Häuschen um die Ecke gegen Bares an, und das gehört laut Buch ganz zufällig dem Besitzer des Salons. Der Name パチンコ Pachinko ahmt das Klackern der Kugeln nach. Reisetipp: Die größte Halle Japans in Kabukicho erkennt ihr am Godzilla auf dem Dach.',
    },
    {
      id: 'irasshaimase',
      type: 'single',
      category: 'In die Vollen – nur in Japan',
      page: 28,
      question:
        'Morgens öffnet das Kaufhaus, die Verkäuferinnen stehen Spalier und verbeugen sich. Was rufen sie euch im Chor zu?',
      options: ['Irasshaimase', 'Arigato gozaimashita', 'Okaerinasai', 'Konnichiwa'],
      answer: 'Irasshaimase',
      hint: 'Laut Buch heißt es „Herzlich willkommen!“.',
      explanation:
        'いらっしゃいませ Irasshaimase schallt euch in jedem Laden und Restaurant entgegen. Antworten müsst ihr nicht, ein Nicken oder Lächeln reicht völlig. Beim Hinausgehen gibt es dann ein langgezogenes „Arigato gozaimashita“.',
    },
    {
      id: 'omotenashi',
      type: 'text',
      category: 'In die Vollen – nur in Japan',
      page: 29,
      question:
        'Tiefe Verbeugungen, hübsch verpackte Ware und alle Zeit der Welt zum Aussuchen. Wie heißt diese japanische Gastfreundschaft?',
      answer: ['Omotenashi'],
      explanation:
        'おもてなし Omotenashi heißt, Gäste von Herzen zu umsorgen, ohne eine Gegenleistung zu erwarten. Dahinter steckt der buddhistische Gedanke 一期一会 Ichigo ichie: Jede Begegnung ist einmalig. Kein Wunder, dass japanische Reisende in deutschen Läden laut Buch einen Kulturschock bekommen.',
    },
    {
      id: 'masken-zahl',
      type: 'number',
      category: 'In die Vollen – nur in Japan',
      page: 31,
      question:
        'Masken trugen Japaner schon lange vor Corona. Wie viele gingen laut Buch damals jedes Jahr über den Ladentisch?',
      answer: 3,
      tolerance: 0.5,
      unit: 'Mrd. Masken',
      explanation:
        'Rund 25 Masken pro Kopf und Jahr! Schon bei der Spanischen Grippe 1918 riet die Regierung dazu. Heute schützt die Maske auch vor Zedernpollen oder versteckt laut Buch ein ungeschminktes Gesicht. Reisetipp: Wer erkältet ist, setzt selbst eine auf, sonst gilt man schnell als Rüpel.',
    },
    {
      id: 'inemuri',
      type: 'single',
      category: 'In die Vollen – nur in Japan',
      page: 33,
      question:
        'Im Bus, in der Vorlesung, sogar an der Schulter von Fremden: Japaner nicken überall kurz ein. Was heißt Inemuri wörtlich?',
      options: ['Anwesend sein und schlafen', 'Mit offenen Augen träumen', 'Die Augen kurz ausruhen', 'Schlafen wie ein Stein'],
      answer: 'Anwesend sein und schlafen',
      hint: 'Laut Buch ist es das Nickerchen, das man sich gönnt, während man eigentlich etwas anderes tut.',
      explanation:
        '居眠り Inemuri gilt nicht als faul: Wer da ist und trotzdem einnickt, hat sich wohl verausgabt. Und weil niemand etwas klaut, schlummert es sich laut Buch überall seelenruhig. Reisetipp: Sinkt in der Bahn ein Kopf auf eure Schulter, ist das ganz normal.',
    },
    {
      id: 'shisa-kanko',
      type: 'single',
      category: 'In die Vollen – nur in Japan',
      page: 35,
      question:
        'Der Zugführer zeigt alle paar Minuten mit dem Finger auf Uhr und Stationsliste und ruft laut dazu. Wie heißt dieses Ritual?',
      options: ['Shisa kanko', 'Anzen daiichi', 'Kaizen', 'Gaman'],
      answer: 'Shisa kanko',
      hint: 'Es ist keine Parole und keine Fabrik-Philosophie, sondern heißt wörtlich „zeigen und rufen“.',
      explanation:
        '指差喚呼 Shisa kanko dient der Sicherheit: Wer auf etwas zeigt und es laut ausspricht, ist wacher und übersieht weniger. Japanische Studien sprechen von bis zu 85 Prozent weniger Fehlern. Reisetipp: Ergattert einen Platz ganz vorn im ersten Waggon, dann seht ihr das Ballett aus nächster Nähe.',
    },
    {
      id: 'automaten',
      type: 'number',
      category: 'In die Vollen – nur in Japan',
      page: 38,
      question:
        'Mitten im Wald, an einsamen Bushaltestellen, überall stehen Getränkeautomaten. Auf wie viele Japaner kommt laut Buch ein Automat?',
      answer: 30,
      tolerance: 5,
      unit: 'Japaner',
      explanation:
        '自動販売機 Jido hanbaiki stehen überall, weil sie praktisch sind und laut Buch kaum jemand sie aufbricht. Es gibt dort auch Suppe, warme Nudeln und sogar Angelköder. Reisetipp: Blaues Preisschild heißt kalt, rotes heiß, und ein rotes Lämpchen heißt ausverkauft.',
    },
    {
      id: 'rolltreppen-steher',
      type: 'multiple',
      category: 'In die Vollen – nur in Japan',
      page: 42,
      question:
        'Nagoya hat 2025 einen neuen Job erfunden: Teams, die auf Rolltreppen einfach stehen bleiben. Was gehört laut Buch dazu?',
      options: [
        'Sechs Stunden pro Schicht stehen',
        'Eilige Läufer freundlich ansprechen',
        'Strafzettel an Läufer verteilen',
        'Jeden Tag im Einsatz sein',
      ],
      answer: ['Sechs Stunden pro Schicht stehen', 'Eilige Läufer freundlich ansprechen'],
      explanation:
        'Die 立ち止まり隊 Tachidomari-tai sind nur vier- bis fünfmal im Monat unterwegs, als gutes Vorbild statt mit Strafzetteln. Auf ihren Jacken steht „Nagoyaka ni STOP shite ne“, frei „Schön gemütlich stehen bleiben“, ein Wortspiel mit Nagoya. Reisetipp: In Tokyo steht man auf der Rolltreppe links, in Osaka rechts.',
    },
    {
      id: 'kukai-koyasan',
      type: 'single',
      category: 'Diesseits und Jenseits',
      page: 51,
      question:
        'Zwischen hohen Zedern liegt auf dem Koyasan der Friedhof Okunoin. Wie ruht dort laut Buch Kukai, der Gründer der Shingon-Schule?',
      options: ['In ewiger Meditation', 'Unter einer uralten Zeder', 'Als Asche in einer Pagode', 'In einem Sarg aus Gold'],
      answer: 'In ewiger Meditation',
      hint: 'Für seine Anhänger ist er nie wirklich gestorben.',
      explanation:
        'Seit dem Jahr 835 meditiert 空海 Kukai, so der Glaube, in seinem Mausoleum, und Mönche bringen ihm bis heute zweimal am Tag Essen. Reisetipp: Übernachtet in einem Tempel auf dem 高野山 Koyasan und geht abends mit Laterne durch den Okunoin.',
    },
    {
      id: 'honen-gebet',
      type: 'single',
      category: 'Diesseits und Jenseits',
      page: 53,
      question:
        'Im 12. Jahrhundert machte der Mönch Honen den Buddhismus fürs einfache Volk leicht. Was reichte laut seiner Lehre, um im Reinen Land wiedergeboren zu werden?',
      options: ['Ein kurzes Gebet aufsagen', 'Jahrelang still meditieren', 'Alle 88 Pilgertempel besuchen', 'Dem Tempel Reis spenden'],
      answer: 'Ein kurzes Gebet aufsagen',
      hint: 'Laut Buch hatten damit plötzlich sogar Sünder und Verbrecher eine Chance.',
      explanation:
        'Das Gebet heißt 念仏 Nenbutsu: „Namu Amida Butsu“, ich nehme Zuflucht zum Amida-Buddha. So einfach, dass es sofort die Massen begeisterte, heute hat die 浄土宗 Jodo-shu rund 7000 Tempel. Reisetipp: Ihr Haupttempel Chionin in Kyoto hat eines der größten Holztore Japans.',
    },
    {
      id: 'nichiren',
      type: 'text',
      category: 'Diesseits und Jenseits',
      page: 56,
      question:
        'Er war so kompromisslos, dass er ins Exil musste und nur knapp der Hinrichtung entging, und gründete trotzdem eine bis heute große Schule. Wie hieß der Mönch?',
      answer: ['Nichiren'],
      explanation:
        '日蓮 Nichiren versprach die Erleuchtung schon zu Lebzeiten: Man muss nur ständig „Namu myoho renge kyo“ wiederholen, eine Verehrung des Lotos-Sutra. Für alle anderen Schulen hatte er laut Buch nur Verachtung übrig. Begraben liegt er im Kuonji auf dem Berg Minobu, dort könnt ihr sogar im Tempel übernachten.',
    },
    {
      id: 'jizo',
      type: 'multiple',
      category: 'Diesseits und Jenseits',
      page: 60,
      question:
        'Kleine Steinfiguren mit rotem Mützchen und Lätzchen stehen an Tempeln und Wegrändern. Wen beschützt Jizo laut Buch?',
      options: ['Reisende', 'Verstorbene Kinder', 'Schüler vor Prüfungen', 'Kaufleute und Händler'],
      answer: ['Reisende', 'Verstorbene Kinder'],
      explanation:
        '地蔵 Jizo könnte längst ins Nirwana, bleibt aber, um Verirrten den Weg zu zeigen. Die roten Mützchen und Lätzchen sind oft Gaben trauernder Eltern, manchmal auch ein Dank, weil ein Kind wieder gesund wurde. Reisetipp: Im Hasedera in Kamakura stehen die „tausend Jizo“.',
    },
    {
      id: 'kami-zahl',
      type: 'number',
      category: 'Diesseits und Jenseits',
      page: 65,
      question:
        'Kami wohnen laut Shinto in Felsen, Bäumen, Gras und Wasser. Wie viele gibt es laut Buch, zumindest symbolisch?',
      answer: 8,
      tolerance: 1,
      unit: 'Mio. Kami',
      explanation:
        '八百万の神 Yaoyorozu no Kami heißt wörtlich „acht Millionen Götter“, gemeint ist einfach: unzählig viele. Laut Buch kann sogar jeder Verstorbene zum Kami werden. Reisetipp: Im Fushimi-Inari-Schrein in Kyoto wachen steinerne Füchse, die Boten des Reisgottes Inari, unter tausenden roten Torii.',
    },
    {
      id: 'tempel-oder-schrein',
      type: 'multiple',
      category: 'Diesseits und Jenseits',
      page: 68,
      question:
        'Am Namen erkennt ihr laut Buch, ob ihr vor einem Tempel oder einem Schrein steht. Welche dieser Orte sind buddhistische Tempel?',
      options: ['Senso-ji', 'Kiyomizu-dera', 'Meiji-jingu', 'Yasaka-jinja', 'Kasuga-taisha'],
      answer: ['Senso-ji', 'Kiyomizu-dera'],
      explanation:
        '寺 ji oder dera heißt Tempel, 神社 jinja, 神宮 jingu und 大社 taisha stehen für Schreine. Auch das Tor verrät es: Vor dem Schrein steht ein Torii, vor dem Tempel oft ein buntes Tor mit grimmigen Wächtern (仁王 Nio). Reisetipp: In Kyoto lauft ihr vom Yasaka-jinja in rund 20 Minuten hoch zum Kiyomizu-dera, perfekt zum Vergleichen.',
    },
    {
      id: 'schrein-gebet',
      type: 'single',
      category: 'Diesseits und Jenseits',
      page: 70,
      question: 'Ihr habt am Shinto-Schrein eure Münze in die Opferbox geworfen. Wie geht es laut Buch richtig weiter?',
      options: [
        'Zweimal verbeugen, zweimal klatschen, einmal verbeugen',
        'Dreimal verbeugen, dreimal klatschen, einmal verbeugen',
        'Einmal verbeugen, zweimal klatschen, zweimal verbeugen',
        'Einmal verbeugen, Hände falten, gar nicht klatschen',
      ],
      answer: 'Zweimal verbeugen, zweimal klatschen, einmal verbeugen',
      hint: 'Bevor ihr still betet, verbeugt ihr euch genauso oft, wie ihr klatscht.',
      explanation:
        '二礼二拍手一礼 Nirei nihakushu ichirei heißt die Formel: zwei Verbeugungen, zweimal Klatschen, eine Verbeugung. Geklatscht wird nur im Schrein, im buddhistischen Tempel bleibt es still. Reisetipp: Hängt vor der Halle ein dickes Seil mit Glocke, läutet ihr vorher einmal.',
    },
    {
      id: 'sumo-shimenawa',
      type: 'single',
      category: 'Diesseits und Jenseits',
      page: 72,
      question:
        'Ein dickes Seil mit gezackten Papierstreifen zeigt: Hier wohnt ein Kami. Wer trägt laut Buch so ein Seil um die Hüfte?',
      options: [
        'Die ranghöchsten Sumo-Ringer',
        'Bräute bei der Shinto-Hochzeit',
        'Shinto-Priester an Neujahr',
        'Mönche auf dem Koyasan',
      ],
      answer: 'Die ranghöchsten Sumo-Ringer',
      hint: 'Gesucht ist niemand, der in einem Schrein oder Tempel arbeitet.',
      explanation:
        'Solche Seile heißen 注連縄 Shimenawa, und der 横綱 Yokozuna, der Großmeister im Sumo, ist sogar nach seinem benannt: Yokozuna heißt „Querseil“. Damit gilt er laut Buch selbst als Wohnort eines Kami. Reisetipp: Im Mai läuft in Tokyo das große Sumo-Turnier im Ryogoku Kokugikan.',
    },
    {
      id: 'omamori',
      type: 'text',
      category: 'Japan und das Glück',
      page: 85,
      question:
        'Am Senso-ji in Tokyo gibt es bunte Stoffbeutelchen mit einem Gebet darin, etwa für Prüfungen oder sichere Fahrt. Wie heißen sie?',
      answer: ['Omamori', 'Glücksbeutel', 'Glücksbeutelchen', 'Amulett'],
      hint: 'Fängt an wie Omikuji, und öffnen darf man es laut Buch nie.',
      explanation:
        'お守り Omamori kommt von 守る mamoru, „beschützen“. Hinten steht laut Buch der Name des Tempels oder Schreins, so ist es Andenken und Glücksbringer in einem. Reisetipp: Nach etwa einem Jahr bringt man es zu einem Schrein oder Tempel zurück, dort wird es feierlich verbrannt.',
    },
    {
      id: 'omikuji',
      type: 'multiple',
      category: 'Japan und das Glück',
      page: 89,
      question:
        'Ihr habt am Schrein für ein paar Hundert Yen ein Omikuji gezogen und gelesen. Was macht ihr laut Buch damit?',
      options: [
        'Gute Lose als Glücksbringer mitnehmen',
        'Schlechte Lose am Schrein festknoten',
        'Schlechte Lose im Feuer verbrennen',
        'Gute Lose zurück in die Box legen',
      ],
      answer: ['Gute Lose als Glücksbringer mitnehmen', 'Schlechte Lose am Schrein festknoten'],
      hint: 'Die tausenden weißen Zettel an den kleinen Zäunen vor jedem Schrein sind laut Buch kein Zufall.',
      explanation:
        '御神籤 Omikuji reichen von 大吉 Dai-kichi, großes Glück, bis 大凶 Dai-kyo, großes Pech. Wer Pech zieht, knotet es fest und lässt es beim Schrein zurück. Und ja, nach diesen Losen ist euer Omikuji-Joker benannt. Reisetipp: Am Senso-ji in Tokyo schüttelt ihr selbst ein Stäbchen aus der Box, und dort heißt fast jedes dritte Los Pech.',
    },
    {
      id: 'mikami-friseur',
      type: 'single',
      category: 'Japan und das Glück',
      page: 92,
      question:
        'Ihr bummelt durch Arashiyama bei Kyoto und stoßt auf den Mikami-jinja. Für welchen Beruf ist sein Kami laut Buch so etwas wie der Schutzpatron?',
      options: ['Friseur', 'Schneider', 'Koch', 'Schmied'],
      answer: 'Friseur',
      hint: 'Im Schrein kommt laut Buch eine ganz spezielle Schere zum Einsatz.',
      explanation:
        'Der Kami ist laut Buch Fujiwara Uemenosuke Masayuki, Japans erster Friseur. Passend: 髪 kami heißt auch „Haar“. Wer ganz sichergehen will, lässt sich vom Priester eine Haarsträhne abschneiden, die im Schrein bleibt. Reisetipp: Für Liebesglück geht ihr im Jishu-jinja am Kiyomizu-dera mit geschlossenen Augen von einem Liebesstein zum anderen.',
    },
    {
      id: 'geldwaesche',
      type: 'single',
      category: 'Japan und das Glück',
      page: 98,
      question:
        'In einer Höhle am Zeniarai-Benzaiten-Schrein in Kamakura wascht ihr laut Buch etwas in heiligem Quellwasser. Was?',
      options: ['Euer Geld', 'Eure Haare', 'Eure Omamori', 'Eure Schuhe'],
      answer: 'Euer Geld',
      hint: 'Der Gott dort kann laut Buch etwas vermehren, sobald es nass geworden ist.',
      explanation:
        '銭洗 Zeniarai heißt wörtlich „Geld waschen“: Scheine und Münzen kommen in ein Bambuskörbchen, dann gießt ihr mit der Kelle Quellwasser darüber. Das gewaschene Geld bringt Glück, also laut Buch mit Bedacht ausgeben. Reisetipp: Vom Bahnhof Kamakura sind es eine halbe Stunde zu Fuß, zum Schluss geht es durch einen kleinen Tunnel.',
    },
    {
      id: 'onsen-quellen',
      type: 'number',
      category: 'Das Beste draus machen!',
      page: 103,
      question:
        'Ihr wollt in Japan unbedingt mal in eine heiße Quelle steigen. Wie viele Onsen-Quellen gibt es laut Buch ungefähr im Land?',
      answer: 30000,
      tolerance: 5000,
      unit: 'Quellen',
      explanation:
        '温泉 Onsen gibt es so viele, weil unter Japan vier Erdplatten aufeinandertreffen. Dieselbe Unruhe im Boden, die das Wasser heizt, bringt laut Buch auch die Erdbeben. Reisetipp: Vor dem Bad gründlich im Sitzen duschen, und das kleine Handtuch kommt nicht ins Wasser, sondern auf den Kopf.',
    },
    {
      id: 'kansai-koffer',
      type: 'single',
      category: 'Das Beste draus machen!',
      page: 106,
      question:
        'Der Flughafen Kansai bei Osaka hält laut Buch seit seiner Eröffnung 1994 einen seltenen Spitzenwert. Welchen?',
      options: [
        'Noch nie ging ein Koffer verloren',
        'Noch nie startete ein Flug zu spät',
        'Noch nie musste er schließen',
        'Noch nie gab es Schlangen am Zoll',
      ],
      answer: 'Noch nie ging ein Koffer verloren',
      hint: 'Mit Pünktlichkeit hat es nichts zu tun, und nasse Füße hatte die Insel laut Buch auch schon.',
      explanation:
        'Rund 10 Millionen Koffer im Jahr, und laut Buch ist seit 1994 keiner verschwunden. Die Kehrseite: 関西国際空港 Kansai steht auf einer künstlichen Insel, die schon über 11 Meter abgesunken ist und spätestens 2056 auf Meereshöhe liegen könnte. Reisetipp: Im Sky Museum am Flughafen seht ihr, wie die Insel gebaut wurde.',
    },
    {
      id: 'sakurajima',
      type: 'text',
      category: 'Das Beste draus machen!',
      page: 109,
      question:
        'Die Großstadt Kagoshima mit rund 600.000 Einwohnern blickt auf einen aktiven Vulkan, der direkt in der Bucht vor der Stadt liegt. Wie heißt er?',
      answer: ['Sakurajima', 'Sakura-jima', 'Kirschblüteninsel'],
      explanation:
        '桜島 Sakurajima heißt „Kirschblüteninsel“ und ist 1117 Meter hoch. Laut Buch tuckert alle halbe Stunde eine Fähre hinüber, und einmal rundherum führt eine Straße, auch für Radler. Reisetipp: Im Yogan Nagisa Park am Sakurajima wartet ein langes, kostenloses Fußbad mit Vulkanblick.',
    },
    {
      id: 'aso-caldera',
      type: 'number',
      category: 'Das Beste draus machen!',
      page: 113,
      question:
        'Die Caldera des Aso auf Kyushu ist laut Buch die größte intakte der Welt, und mittendrin raucht es. Wie viele Menschen leben dort trotzdem dauerhaft?',
      answer: 45000,
      tolerance: 7000,
      unit: 'Menschen',
      explanation:
        '阿蘇 Aso ist so riesig, dass man im Zug gar nicht merkt, dass man schon im Vulkan sitzt. Die Bauern haben den sauren Ascheboden mit Rindermist und Heu fruchtbar gemacht, heute wachsen dort Reis, Tomaten und Aso-Takana. Reisetipp: Am Krater Nakadake gilt wegen giftiger Gase oft eine Sperre, also vorher die Lage prüfen.',
    },
    {
      id: 'nagoro-puppen',
      type: 'single',
      category: 'Das Beste draus machen!',
      page: 115,
      question:
        'Im Bergdorf Nagoro auf Shikoku warten Leute auf den Bus, und in der Schule läuft eine Aufführung. Wer sind diese Dorfbewohner laut Buch?',
      options: ['Lebensgroße Puppen', 'Bezahlte Schauspieler', 'Menschenähnliche Roboter', 'Lauter Hundertjährige'],
      answer: 'Lebensgroße Puppen',
      hint: 'Bezahlt wird hier niemand, und Strom brauchen sie auch nicht.',
      explanation:
        'Seit 2007 baut Tsukimi Ayano laut Buch für jeden gestorbenen oder weggezogenen Nachbarn eine Puppe, mit dessen Gesicht und Kleidung. Daher der Name かかしの里 Kakashi no Sato, „Dorf der Vogelscheuchen“. Die Schule ist seit 2012 zu, heute sitzen dort Puppen. Reisetipp: Im selben Iya-Tal hängen alte Brücken aus Bergranken über dem Fluss.',
    },
    {
      id: 'reisfeld-kunst',
      type: 'single',
      category: 'Das Beste draus machen!',
      page: 120,
      question:
        'In Inakadate seht ihr auf den Reisfeldern riesige Bilder, sogar Hokusais „Große Welle“. Wie kommen sie laut Buch dahin?',
      options: [
        'Mit bunten Reissorten gepflanzt',
        'Mit Farbe auf die Halme gesprüht',
        'Mit Lichtern auf das Feld projiziert',
        'Mit farbigem Kies ausgelegt',
      ],
      answer: 'Mit bunten Reissorten gepflanzt',
      hint: 'Am Ende wird laut Buch alles geerntet und gegessen.',
      explanation:
        '田んぼアート Tambo Art gibt es seit 1993: Alte Reissorten wachsen in anderen Farben, und das halbe Dorf pflanzt mit Pflöcken und Seilen wie beim Malen nach Zahlen. Heute machen es laut Buch über hundert Orte nach. Reisetipp: Die Bilder seht ihr etwa von Juni bis September, im Mai sind die Felder gerade erst bepflanzt.',
    },
    {
      id: 'reis-autos',
      type: 'multiple',
      category: 'Das Beste draus machen!',
      page: 122,
      question:
        'Ihr holt am Flughafen einen Mietwagen ab. Welche dieser Automarken tragen laut Buch ein Reisfeld im Namen?',
      options: ['Honda', 'Toyota', 'Nissan', 'Suzuki'],
      answer: ['Honda', 'Toyota'],
      explanation:
        '本田 Honda heißt laut Buch „Hauptreisfeld“, 豊田 Toyota „reiches Reisfeld“, beides Familiennamen der Gründer. Das Zeichen 田 sieht aus wie ein Feld mit Wegen dazwischen. Reisetipp: Achtet mal drauf, es steckt auch in Narita 成田 und Haneda 羽田, den Flughäfen von Tokyo.',
    },
    {
      id: 'sicherheit-geschichten',
      type: 'multiple',
      category: '(Un-)Gefährliches Japan',
      page: 128,
      question:
        'Über Japans Sicherheit hört man viele wundersame Geschichten. Welche davon sind laut Buch wahr?',
      options: [
        'Taxifahrer sind absolut ehrlich',
        'Verlorenes landet meist im Fundbüro',
        'Polizisten sprechen fließend Englisch',
        'Schlangen sind seltener als Überfälle',
      ],
      answer: ['Taxifahrer sind absolut ehrlich', 'Verlorenes landet meist im Fundbüro'],
      explanation:
        'Laut Buch stimmen die Geschichten wirklich, nur mit dem Englisch hapert es manchmal. Die Mordrate liegt bei 0,23 pro 100.000 Menschen, in Deutschland bei 0,9. Gefährlicher ist eher die Schlange im hohen Gras. Reisetipp: Habt ihr etwas verloren, fragt im nächsten 交番 Koban, dem kleinen Polizeihäuschen an der Ecke.',
    },
    {
      id: 'baeren-doerfer',
      type: 'single',
      category: '(Un-)Gefährliches Japan',
      page: 132,
      question:
        'Bären tauchen laut Buch immer öfter in Siedlungen auf, sogar in der Millionenstadt Sendai. Warum verlieren sie ihre Scheu?',
      options: ['Viele Dörfer stehen leer', 'Ihre Wälder werden gerodet', 'Touristen füttern sie an', 'Wanderer scheuchen sie auf'],
      answer: 'Viele Dörfer stehen leer',
      hint: 'Mit Touristen oder Wanderern hat es nichts zu tun.',
      explanation:
        'Laut Buch ist es genau andersherum, als man denkt: Weil Dörfer durch Überalterung und Landflucht veröden, wagen sich die Bären näher heran. Auf Honshu leben rund 10.000 月の輪熊 Tsukinowaguma, Kragenbären mit hellem Halbmond auf der Brust. Reisetipp: Beim Wandern ein Bärenglöckchen tragen und gesperrte Wege meiden.',
    },
    {
      id: 'mukade-schuhe',
      type: 'single',
      category: '(Un-)Gefährliches Japan',
      page: 134,
      question:
        'Je wärmer es ist, desto eher solltet ihr laut Buch morgens eure Schuhe ausklopfen, wenn sie draußen standen. Wovor?',
      options: ['Giftigen Tausendfüßlern', 'Joro-Spinnen', 'Kleinen Skorpionen', 'Jungen Mamushi-Vipern'],
      answer: 'Giftigen Tausendfüßlern',
      hint: 'Gesucht sind weder Spinnen noch Schlangen.',
      explanation:
        'ムカデ Mukade werden laut Buch bis zu 20 cm lang und sind alle giftig. Ein Biss ist nicht tödlich, verdirbt euch aber locker den Urlaub. Darum wandern die Schuhe in Japan sowieso nach drinnen. Reisetipp: Im 玄関 Genkan, dem Eingang mit der kleinen Stufe, zieht ihr sie aus.',
    },
    {
      id: 'kappa-gurken',
      type: 'text',
      category: '(Un-)Gefährliches Japan',
      page: 146,
      question:
        'Am Kappa-Fuchi in Tono kann man laut Buch sogar Kappas angeln, die gefürchteten Wassergeister. Was hängt dabei am Haken?',
      answer: ['Gurken', 'Gurke', 'Salatgurke', 'Kyuri'],
      hint: 'Kein Fisch und kein Fleisch, sondern ein Gemüse, das Kappas laut Buch über alles lieben.',
      explanation:
        'Kappas sind ganz verrückt nach Gurken, daher heißt die Gurken-Sushi-Rolle かっぱ巻き Kappamaki. Die Sagen sollten Kinder vom Baden in Teichen abhalten, und im Notfall hilft laut Buch auch ein kräftiger Pups. Reisetipp: Im Sogen-ji in Tokyo, dem „Kappa-Tempel“, legen Besucher den Kappas Gurken hin.',
    },
    {
      id: 'fukushima-heute',
      type: 'multiple',
      category: '(Un-)Gefährliches Japan',
      page: 149,
      question:
        'Euer Shinkansen von Tokyo in den Norden hält in Fukushima. Was gilt dort laut Buch heute?',
      options: [
        'Die Strahlung in der Stadt ist nicht erhöht',
        'Lebensmittel werden regelmäßig geprüft',
        'Die Krebszahlen sind deutlich gestiegen',
        'Die Stadt liegt mitten in der Sperrzone',
      ],
      answer: ['Die Strahlung in der Stadt ist nicht erhöht', 'Lebensmittel werden regelmäßig geprüft'],
      explanation:
        '福島 Fukushima heißt ausgerechnet „Glücksinsel“. Die Stadt liegt laut Buch weit außerhalb der Sperrzone, die Messwerte kann jeder live im Netz nachsehen. Und beim großen Beben 2011 mit Stärke 9,1 entgleiste laut Buch kein einziger Shinkansen.',
    },
    {
      id: 'randoseru',
      type: 'single',
      category: 'Schräge Importe',
      page: 155,
      question:
        'Morgens in der Bahn seht ihr Grundschüler mit robusten Ranzen. Woher stammt laut Buch das Vorbild dafür?',
      options: ['Aus den Niederlanden', 'Aus Deutschland', 'Aus Großbritannien', 'Aus Frankreich'],
      answer: 'Aus den Niederlanden',
      hint: 'Bei Industrie und Militär war dieses Land laut Buch nicht das Vorbild.',
      explanation:
        'ランドセル Randoseru kommt vom niederländischen „ransel“ und sieht seit der Meiji-Zeit fast gleich aus. Damals holte sich Japan überall Vorbilder, aus Deutschland etwa für Medizin und Recht. Reisetipp: In großen Kaufhäusern gibt es ganze Randoseru-Abteilungen, und die Preise lassen staunen.',
    },
    {
      id: 'eislauf-wuerfel',
      type: 'text',
      category: 'Schräge Importe',
      page: 156,
      question:
        'Ein Lehrer aus Zerbst gründete laut Buch in Sendai den ersten Eislauf-Club Japans und gilt dort als Erfinder des Eislaufens. Wie hieß er mit Nachnamen?',
      answer: ['Würfel', 'Wuerfel', 'Georg Würfel'],
      hint: 'Sein Nachname klingt nach Spieleabend.',
      explanation:
        'Georg Würfel ist in Deutschland kaum bekannt, in Japan bekam er sogar einen Orden vom Kaiser. Auf einer kleinen Tafel am Teich Goshikinuma heißt er laut Buch allerdings „Herr Wilhelm“. Reisetipp: In Sendai stehen an der U-Bahn-Station International Center mannshohe Figuren der Eiskunstlauf-Stars Yuzuru Hanyu und Shizuka Arakawa.',
    },
    {
      id: 'adressen-hausnummer',
      type: 'single',
      category: 'Schräge Importe',
      page: 162,
      question:
        'Ihr sucht in Ginza einen Laden mit der Adresse 3-5-3. Wonach wird laut Buch die letzte Zahl, die Hausnummer, vergeben?',
      options: [
        'Nach dem Baudatum des Hauses',
        'Nach der Reihenfolge an der Straße',
        'Nach dem Abstand zum Stadtzentrum',
        'Nach der Größe des Grundstücks',
      ],
      answer: 'Nach dem Baudatum des Hauses',
      hint: 'Mit der Lage des Hauses hat die Zahl laut Buch nichts zu tun.',
      explanation:
        'Straßennamen gibt es in Japan kaum. Eine Adresse nennt Viertel, Block (丁目 Chome) und Hausnummer, und wer zuerst gebaut hat, bekam laut Buch die kleinere Zahl. Kein Wunder, dass so viele im 交番 Koban nach dem Weg fragen. Ausnahme Sapporo: Dort zählen die Blöcke wie auf einem Schachbrett vom Odori-Park aus. Reisetipp: Im Mai blüht dort der Flieder, samt Fest im Park.',
    },
    {
      id: 'jeans-kojima',
      type: 'single',
      category: 'Schräge Importe',
      page: 168,
      question:
        'Ein Freund wünscht sich von eurer Reise keinen Kimono, sondern eine Jeans. Aus welcher Gegend kommen laut Buch die besten Jeans der Welt?',
      options: ['Kojima in Okayama', 'Harajuku in Tokyo', 'Nishijin in Kyoto', 'Kiryu in Gunma'],
      answer: 'Kojima in Okayama',
      hint: 'Für die besten Jeans müsst ihr laut Buch raus aus Tokyo und Kyoto.',
      explanation:
        'Rund um 児島 Kojima entstehen laut Buch schon seit dem 17. Jahrhundert feine Stoffe, seit 1972 auch ganz japanischer Selvedge-Denim. Gewebt wird auf alten Shuttle-Webstühlen, oft von Toyoda, aus dem später Toyota wurde. Und ein Kimono kostet laut Buch eh so viel wie ein Kleinwagen. Reisetipp: In der Kojima Jeans Street verkaufen die Hersteller direkt.',
    },
    {
      id: 'kei-cars',
      type: 'number',
      category: 'Männerkram',
      page: 173,
      question:
        'Auf den Straßen fallen euch kleine, kastenförmige Autos auf, die Kei Cars. Welchen Marktanteil haben sie laut Buch in Japan?',
      answer: 40,
      tolerance: 8,
      unit: 'Prozent',
      explanation:
        '軽自動車 Keijidosha heißt „leichtes Automobil“. Die schmalen Kisten passen laut Buch durch enge Wohnstraßen und auf winzige Stellplätze vor dem Haus, darum hat fast jeder Hersteller von Nissan bis Mitsubishi eigene Modelle nur für Japan. Reisetipp: Achtet auf die gelben Nummernschilder, die tragen nur Kei Cars.',
    },
    {
      id: 'shinkansen-taifun',
      type: 'single',
      category: 'Männerkram',
      page: 193,
      question:
        'Als 2023 ein Taifun den Bahnverkehr durcheinanderbrachte, standen am Bahnhof Hiroshima Fernsehteams. Was filmten sie laut Buch?',
      options: [
        'Die Tafeln mit den Abfahrten',
        'Die Schlangen vor den Schaltern',
        'Die Verbeugung des Bahnchefs',
        'Die Gestrandeten in der Halle',
      ],
      answer: 'Die Tafeln mit den Abfahrten',
      hint: 'Es ging laut Buch nicht um Menschen, die irgendwo warten mussten.',
      explanation:
        'Stundenlange Verspätungen auf der Tafel hatte man laut Buch schlicht noch nie gesehen. Ein 新幹線 Shinkansen ist im Schnitt nur Sekunden zu spät, er fährt auf eigenen Gleisen, und schon bei ein paar Minuten entschuldigt sich der Zugführer ausführlich. Reisetipp: Auf dem Bahnsteig ist markiert, wo euer Wagen hält, dort stellt ihr euch ordentlich an.',
    },
    {
      id: 'englisch-osaka',
      type: 'multiple',
      category: 'Für Sprachen-Nerds',
      page: 198,
      question: 'Ihr fragt auf Englisch nach dem Weg. Womit könnt ihr laut Buch rechnen?',
      options: [
        'In Osaka hilft euch schnell jemand',
        'Ältere Männer üben gern ihr Englisch',
        'In Tokyo spricht fast jeder Englisch',
        'Auf dem Land klappt es am besten',
      ],
      answer: ['In Osaka hilft euch schnell jemand', 'Ältere Männer üben gern ihr Englisch'],
      explanation:
        'Nur rund 15 Prozent der Japaner sprechen laut Buch passabel Englisch, und selbst in Tokyo erschrecken manche, wenn ein Ausländer sie anspricht. In Osaka oder Kobe steht ihr dagegen kaum zwei Minuten ratlos herum. Gern helfen auch ältere Herren, die im Ruhestand Sprachkurse belegen, manche sogar auf Deutsch. Reisetipp: Ein freundliches すみません Sumimasen öffnet fast jede Tür.',
    },
    {
      id: 'peko-peko',
      type: 'single',
      category: 'Für Sprachen-Nerds',
      page: 204,
      question:
        'Nach dem Tempelbesuch seid ihr richtig hungrig. Mit welchem Lautwort sagt man das laut Buch auf Japanisch?',
      options: ['Peko-peko', 'Goro-goro', 'Paku-paku', 'Zaku-zaku'],
      answer: 'Peko-peko',
      hint: 'Mit Donner oder knusprigen Keksen hat es nichts zu tun.',
      explanation:
        'お腹がペコペコ Onaka ga peko-peko heißt so viel wie „Ich hab einen Bärenhunger“. Japanisch hat laut Buch wohl mehr Lautwörter als jede andere Sprache, sogar für Stimmungen. Der Hund bellt wanwan, Kekse knabbert man zaku-zaku, und goro-goro grollt der Donner. Reisetipp: Sagt im Izakaya „peko-peko“, dann habt ihr die Lacher auf eurer Seite.',
    },
    {
      id: 'kanji-orakel',
      type: 'single',
      category: 'Für Sprachen-Nerds',
      page: 214,
      question:
        'Die Vorläufer der Kanji ritzte man laut Buch vor über 3000 Jahren in China in Knochen und Schildkrötenpanzer. Wie lasen die Wahrsager daraus die Antwort der Götter?',
      options: [
        'Sie hielten sie ins Feuer',
        'Sie warfen sie wie Würfel',
        'Sie legten sie ins Wasser',
        'Sie vergruben sie über Nacht',
      ],
      answer: 'Sie hielten sie ins Feuer',
      hint: 'Geworfen oder versteckt wurde dabei laut Buch nichts.',
      explanation:
        'Die Risse, die in der Hitze entstanden, galten laut Buch als Antwort der Götter, und viele der eingeritzten Bildchen stecken bis heute in der Schrift. Später setzte man sie zusammen: Drei Bäume 木 ergeben den Wald 森, Regen 雨 über einem Paket 包 den Hagel 雹. Der Name 漢字 Kanji heißt übrigens „Zeichen der Han“, also aus China.',
    },
    {
      id: 'date-masamune',
      type: 'text',
      category: 'Unbekannte Japaner',
      page: 223,
      question:
        'Hoch zu Ross, mit riesiger Mondsichel am Helm, blickt Date Masamune bis heute über seine Stadt. Welche hat er laut Buch gegründet?',
      answer: ['Sendai'],
      explanation:
        'Sendai gibt es laut Buch erst seit Anfang des 17. Jahrhunderts, die ganze Stadt war Masamunes Projekt, samt Burg und Osaki-Hachimangu-Schrein. Schon als Kleinkind verlor er durch die Pocken sein rechtes Auge, daher sein Spitzname 独眼竜 Dokuganryu, „einäugiger Drache“. Reisetipp: Sein Reiterstandbild steht oben auf dem Burgberg, mit Blick über die ganze Stadt.',
    },
    {
      id: 'saigo-takamori',
      type: 'single',
      category: 'Unbekannte Japaner',
      page: 227,
      question:
        'Im Ueno-Park steht eine Statue von Saigo Takamori, der 1877 den großen Aufstand der Samurai anführte. Wofür hatte er sich laut Buch vorher selbst eingesetzt?',
      options: [
        'Für die allgemeine Wehrpflicht',
        'Für die Rückkehr des Shoguns',
        'Für Japans Öffnung zum Westen',
        'Für mehr Rechte der Samurai',
      ],
      answer: 'Für die allgemeine Wehrpflicht',
      hint: 'Weder dem Shogun noch den Samurai wollte er damit laut Buch etwas Gutes tun.',
      explanation:
        'Das ist die Pointe: Saigo half laut Buch selbst, Feudalsystem und Samurai abzuschaffen, und sorgte dafür, dass Edo kampflos übergeben wurde. Später drängten ihn seine Schüler in Satsuma, lauter Ex-Samurai, zum Aufstand. Der Film „Last Samurai“ ist lose von ihm inspiriert. Reisetipp: Im Ueno-Park steht er ganz zivil im Yukata, mit seinem Hund an der Leine.',
    },
    {
      id: 'tenno',
      type: 'multiple',
      category: 'Unbekannte Japaner',
      page: 238,
      question:
        'Ihr spaziert am Wassergraben des Kaiserpalasts in Tokyo entlang. Was gilt laut Buch für den Tenno und seine Familie?',
      options: [
        'Er stammt von der Sonnengöttin ab',
        'Erst 1945 hörte das Volk seine Stimme',
        'Seine Familie sorgt oft für Skandale',
        'Jahrhundertelang lebte er in Edo',
      ],
      answer: ['Er stammt von der Sonnengöttin ab', 'Erst 1945 hörte das Volk seine Stimme'],
      explanation:
        'Das Kaiserhaus ist laut Buch die älteste Monarchie der Welt, die es noch gibt. Von 1192 bis 1868 lebte der Tenno ziemlich machtlos in Kyoto, und seine Stimme hörte das Volk erst im Radio, bei der Kapitulation. Skandale hält das strenge Hofamt 宮内庁 Kunaicho klein. Reisetipp: Am 2. Januar und am 23. Februar winkt die Familie vom Palastbalkon.',
    },
    {
      id: 'schulessen',
      type: 'single',
      category: 'Kulinarisches',
      page: 243,
      question:
        'Im Daitokuji-Tempel in Tsuruoka steht ein schlichtes Denkmal mit einem schwarzen Kegel. Woran erinnert es laut Buch?',
      options: [
        'An das erste Schulessen Japans',
        'An die Opfer einer Hungersnot',
        'An ausgediente Nähnadeln',
        'An den Gründer des Tempels',
      ],
      answer: 'An das erste Schulessen Japans',
      hint: 'Geehrt wird hier laut Buch kein Mensch und kein Unglück.',
      explanation:
        'Die Tempelschule war laut Buch eine Armenschule, und mit leerem Magen lernt es sich schlecht. Also sammelten die Mönche Almosen und tischten 1889 das erste 給食 Kyushoku auf: Reisbällchen, Lachs und eingelegtes Gemüse. Heute gibt es Schulessen fast überall, und die Kinder teilen es in weißen Kitteln selbst aus. Reisetipp: Onigiri mit Lachs gibt es in jedem Konbini.',
    },
    {
      id: 'nudel-alter',
      type: 'number',
      category: 'Kulinarisches',
      page: 249,
      question:
        'Ramen stammen laut Buch eigentlich aus China. Dort fand man 2002 auch die älteste Nudel der Welt, zum Leidwesen der Italiener. Wie alt ist sie?',
      answer: 4000,
      tolerance: 600,
      unit: 'Jahre',
      explanation:
        'Die Nudel lag laut Buch bei Ausgrabungen in Lajia und ähnelt den heutigen Ramen erstaunlich. Der Name ラーメン Ramen geht wohl auf die chinesischen Lamian zurück, „gezogene Nudeln“. Wollt ihr euch im Ramen-Laden unbeliebt machen, betont ihr laut Buch die chinesische Herkunft. Reisetipp: Schlürfen ist ausdrücklich erlaubt, es kühlt und zeigt, dass es schmeckt.',
    },
    {
      id: 'satsuma',
      type: 'text',
      category: 'Kulinarisches',
      page: 257,
      question:
        'Mikan heißen in Japan die Mandarinen. Eine kernlose Sorte wurde laut Buch eigens in Japan gezüchtet. Wie heißt sie?',
      answer: ['Satsuma', 'Unshu Mikan', 'Satsuma-Mandarine'],
      hint: 'So hieß auch die Heimat von Saigo Takamoris Samurai-Aufstand.',
      explanation:
        '薩摩 Satsuma hieß die alte Provinz im Süden Kyushus, das heutige Kagoshima. Angebaut wird die Sorte laut Buch etwa in Wakayama, und unter ihrem Namen liegt sie im Winter auch bei uns im Supermarkt. Japan hat wohl die größte Zitrusvielfalt der Welt. Reisetipp: Yuzu-Pulver gibt es dort in jedem Supermarkt, viel günstiger als bei uns.',
    },
    {
      id: 'senbei',
      type: 'single',
      category: 'Kulinarisches',
      page: 263,
      question:
        'Zum Schluss etwas zum Knabbern: Die heutigen Senbei soll laut Buch eine Teehaus-Wirtin in Soka erfunden haben. Was tat sie?',
      options: [
        'Sie grillte Reisklöße vom Vortag',
        'Sie trocknete übrige Neujahrs-Mochi',
        'Sie röstete Reis vom Topfboden',
        'Sie frittierte Reste vom Tempurateig',
      ],
      answer: 'Sie grillte Reisklöße vom Vortag',
      hint: 'Laut Buch war Holzkohle im Spiel, aber weder Öl noch Neujahr.',
      explanation:
        'Laut Legende bestrich die Wirtin Osa übrig gebliebene Dango mit Sojasoße und grillte sie über Holzkohle, fortan gab es das zum Tee. Die Urform der 煎餅 Senbei kam schon vor rund 2000 Jahren aus China. Reisetipp: Frisch vom Grill schmecken sie am besten, etwa in den Gassen von Asakusa. Und jetzt: いってらっしゃい Itterasshai, gute Reise!',
    },
  ],
};

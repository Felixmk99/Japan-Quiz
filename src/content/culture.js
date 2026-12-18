// ╔══════════════════════════════════════════════════════════════════════╗
// ║  JAPAN ZUM AUFWÄRMEN: Häppchen, Orakel, Sprüche und der Namahage       ║
// ║  Hier darf man nach Herzenslust ergänzen oder umformulieren.           ║
// ╚══════════════════════════════════════════════════════════════════════╝

// 豆知識 Mame-chishiki, wörtlich „Bohnenwissen“: kleine, nützliche Fakten.
export const FACTS = [
  {
    title: 'Festzeit in Asakusa',
    text: 'Am dritten Maiwochenende feiert Asakusa das Sanja Matsuri, 2027 voraussichtlich vom 14. bis 16. Mai. Dann schaukeln Träger unter „Wasshoi!“-Rufen rund hundert tragbare Schreine (神輿 Mikoshi) durch die Gassen des Viertels. Wer da in Tokyo ist: unbedingt hin!',
  },
  {
    title: 'Schwarze Eier am Vulkan',
    text: 'In Owakudani, dem „großen kochenden Tal“ von Hakone, garen Eier im heißen Schwefelwasser, bis ihre Schale pechschwarz ist (Kuro-tamago). Jedes soll sieben Lebensjahre schenken. Vorher kurz nachschauen, ob das Tal offen ist, der Vulkan hat manchmal schlechte Laune.',
  },
  {
    title: 'Der schüchterne Fuji',
    text: 'Der Fuji versteckt sich gern hinter Wolken, am ehesten zeigt er sich frühmorgens. In Hakone heißt das: Wecker stellen und gleich aus dem Fenster schauen. Im Mai liegt oben noch Schnee, bestiegen wird er erst ab Juli.',
  },
  {
    title: 'Erst waschen, dann baden',
    text: 'Im Onsen, der heißen Quelle, wäscht man sich erst gründlich auf dem Hocker und steigt dann nackt ins Becken. Das kleine Handtuch kommt nicht ins Wasser, sondern auf den Kopf. Gilt in Hakone genauso wie in jedem Ryokan.',
  },
  {
    title: 'Gold zum Essen in Kanazawa',
    text: 'Rund 99 Prozent des japanischen Blattgolds werden in Kanazawa hauchdünn geschlagen. Dort landet es sogar aufs Softeis, ein ganzes Blatt obendrauf. Danach geht’s in den Kenroku-en, einen der drei berühmtesten Gärten Japans.',
  },
  {
    title: 'Kuidaore in Osaka',
    text: 'Osaka nennt sich die Stadt des 食い倒れ Kuidaore, frei übersetzt „essen, bis man umfällt“ oder „sich arm essen“. Am Kanal Dotonbori gibt’s Takoyaki und Okonomiyaki, und von der Leuchtwand winkt der Glico-Läufer mit hochgerissenen Armen.',
  },
  {
    title: 'Eine Nacht im Tempel',
    text: 'Auf dem Koyasan stehen über hundert Tempel, gut fünfzig davon nehmen Gäste auf (宿坊 Shukubo). Abends gibt’s Shojin Ryori, das fleischlose Essen der Mönche, und frühmorgens dürft ihr beim Gebet dabei sein. Auf rund 800 Metern werden die Nächte frisch, also eine Jacke einpacken.',
  },
  {
    title: 'Die Badewanne selbst buddeln',
    text: 'In Kawayu Onsen sprudelt heißes Wasser direkt aus dem Flussbett. Am Ufer grabt ihr euch eine eigene Wanne und mischt die Temperatur mit kaltem Flusswasser. Badesachen mitnehmen, der Fluss ist öffentlich. Im Winter wird ein Stück davon zum Sennin-buro, dem Bad für tausend Leute.',
  },
  {
    title: 'Die Krähe mit drei Beinen',
    text: 'Im Kumano-Gebiet um Kawayu soll eine dreibeinige Krähe, Yatagarasu, dem ersten Kaiser den Weg gezeigt haben. Heute prangt sie im Wappen der japanischen Fußball-Nationalmannschaft. Ganz in der Nähe steht ein fast 34 Meter hohes Torii, eines der größten der Welt.',
  },
  {
    title: 'Kyoto im Mai',
    text: 'Ab dem 1. Mai bauen die Restaurants am Kamo-Fluss in Kyoto Holzterrassen übers Wasser (Noryo-yuka), Abendessen mit Flussrauschen inklusive. Und Fushimi Inari hat rund um die Uhr offen: Frühmorgens habt ihr die Tausenden roten Tore fast für euch allein.',
  },
];

// おみくじ Omikuji: Orakelzettel, wie man sie am Schrein zieht.
export const FORTUNES = [
  {
    kanji: '大吉',
    reading: 'Daikichi',
    meaning: 'Großes Glück',
    text: 'Der Fuji zeigt sich ohne eine einzige Wolke, und jeder Zug fährt auf die Sekunde. Besser wird’s nicht!',
  },
  {
    kanji: '中吉',
    reading: 'Chukichi',
    meaning: 'Mittleres Glück',
    text: 'Im Kenroku-en blüht gerade etwas Wunderschönes, und weit und breit ist kein Reisebus in Sicht.',
  },
  {
    kanji: '小吉',
    reading: 'Shokichi',
    meaning: 'Kleines Glück',
    text: 'Der Getränkeautomat am Bahnsteig hat genau euer Lieblingsgetränk, und zwar heiß.',
  },
  {
    kanji: '吉',
    reading: 'Kichi',
    meaning: 'Glück',
    text: 'Ein Hirsch in Nara verbeugt sich vor euch. Einen Keks will er trotzdem.',
  },
  {
    kanji: '末吉',
    reading: 'Suekichi',
    meaning: 'Künftiges Glück',
    text: 'Das Glück kommt noch. Spätestens nach dem nächsten Kapitel.',
  },
  {
    kanji: '凶',
    reading: 'Kyo',
    meaning: 'Pech',
    text: 'Pech! Macht nichts: Was man in Japan mit so einem Zettel macht, steht im Buch. Bis dahin einfach noch mal ziehen.',
  },
];

// 言葉 Kotoba: nützliche Sätze für die Reise.
export const PHRASES = [
  { ja: 'すみません', romaji: 'Sumimasen', de: 'Entschuldigung! Damit spricht man Leute an, drängelt sich durch und sagt sogar Danke. Passt fast immer.' },
  { ja: 'ありがとうございます', romaji: 'Arigato gozaimasu', de: 'Vielen Dank! (Mit Verbeugung doppelt so gut.)' },
  { ja: 'おいしい！', romaji: 'Oishii!', de: 'Lecker! Damit macht ihr jeden Koch glücklich.' },
  { ja: '乾杯！', romaji: 'Kanpai!', de: 'Prost! Und nie selbst nachschenken, immer nur den anderen.' },
  { ja: 'いただきます', romaji: 'Itadakimasu', de: 'Sagt man vor dem Essen. Heißt ungefähr: „Ich empfange dankbar.“' },
  { ja: 'ごちそうさまでした', romaji: 'Gochisosama deshita', de: 'Nach dem Essen: „Danke für das köstliche Essen.“' },
  { ja: 'お会計お願いします', romaji: 'O-kaikei onegaishimasu', de: 'Die Rechnung, bitte. (Oft reicht ein X mit den Zeigefingern.)' },
  { ja: '駅はどこですか？', romaji: 'Eki wa doko desu ka?', de: 'Wo ist der Bahnhof?' },
  { ja: 'これください', romaji: 'Kore kudasai', de: 'Das hier, bitte. Dabei auf das Plastikessen im Schaufenster zeigen.' },
  { ja: '大丈夫です', romaji: 'Daijobu desu', de: 'Alles gut! Heißt auch: „Nein danke, brauche ich nicht.“' },
  { ja: 'トイレはどこですか？', romaji: 'Toire wa doko desu ka?', de: 'Wo ist die Toilette?' },
  { ja: 'いくらですか？', romaji: 'Ikura desu ka?', de: 'Wie viel kostet das?' },
];

// Jubel bei richtigen Antworten.
export const CHEERS = [
  { ja: 'すごい！', romaji: 'Sugoi!', de: 'Wahnsinn, richtig!' },
  { ja: 'さすが！', romaji: 'Sasuga!', de: 'Typisch du, natürlich gewusst!' },
  { ja: 'お見事！', romaji: 'Omigoto!', de: 'Meisterhaft!' },
  { ja: '天才！', romaji: 'Tensai!', de: 'Ein Genie!' },
  { ja: '正解！', romaji: 'Seikai!', de: 'Richtig!' },
  { ja: 'よくできました', romaji: 'Yoku dekimashita', de: 'Gut gemacht! So stempeln japanische Lehrer gute Hausaufgaben ab.' },
];

// Bei Teilpunkten.
export const NEARLY = [
  { ja: '惜しい！', romaji: 'Oshii!', de: 'Knapp! Ein Teil war richtig.' },
  { ja: 'もう少し！', romaji: 'Mo sukoshi!', de: 'Fast! Da fehlte nur ein bisschen.' },
];

// Kotowaza: japanische Sprichwörter zum Trost bei falschen Antworten.
export const PROVERBS = [
  { ja: '猿も木から落ちる', romaji: 'Saru mo ki kara ochiru', de: 'Auch Affen fallen mal vom Baum.' },
  { ja: '弘法にも筆の誤り', romaji: 'Kobo ni mo fude no ayamari', de: 'Sogar der große Schreibmeister Kobo hat sich mal verschrieben.' },
  { ja: '河童の川流れ', romaji: 'Kappa no kawa nagare', de: 'Auch ein Kappa wird mal vom Fluss mitgerissen.' },
  { ja: '失敗は成功のもと', romaji: 'Shippai wa seiko no moto', de: 'Fehler sind der Anfang vom Erfolg.' },
  { ja: '急がば回れ', romaji: 'Isogaba maware', de: 'Wer es eilig hat, nimmt den Umweg. Also: Kapitel noch mal lesen.' },
  { ja: '知らぬが仏', romaji: 'Shiranu ga hotoke', de: 'Was man nicht weiß, macht einen so friedlich wie Buddha.' },
  { ja: '七転び八起き', romaji: 'Nanakorobi yaoki', de: 'Siebenmal hinfallen, achtmal aufstehen.' },
];

// なまはげ Namahage: der Dämon, der aufpasst, dass gelesen wird.
export const NAMAHAGE = {
  call: { ja: '怠け者はいねがー！', romaji: 'Namakemono wa inee ga?', de: 'Gibt’s hier Faulpelze?!' },
  about:
    'Der Namahage kommt aus Oga im Norden Japans. An Silvester ziehen dort Männer mit Dämonenmasken und Strohmänteln von Haus zu Haus und suchen nach Faulpelzen. Wer fleißig war, bekommt Glück fürs neue Jahr. Seit 2018 gehört der Brauch zum UNESCO-Kulturerbe.',
  // {days}, {pages}, {date} und {page} (Seite nach Leseplan) werden automatisch ersetzt.
  lines: {
    beforeGift: 'Psst! Das Buch liegt noch unterm Weihnachtsbaum. Ab dem {date} wird gelesen, und ich schau nach!',
    giftDay: 'Merii Kurisumasu! In Japan gibt’s heute Brathähnchen, bei euch ein Buch. Ab jetzt wird gelesen, ich schau nach!',
    newYearsEve: 'Heute ist Omisoka, Silvester! Meine große Nacht: In Oga poltere ich von Haus zu Haus. Und bei euch frag ich: Bis Seite {page} geschafft?',
    newYear: 'Akemashite omedeto, frohes neues Jahr! Guter Vorsatz: jeden Tag ein paar Seiten Japan. Ich kontrolliere!',
    far: 'Noch {days} Tage? Klingt nach viel. Das sagen alle Faulpelze! {pages} am Tag, dann bleibe ich friedlich.',
    mid: 'Nur noch {days} Tage! Liegt das Buch etwa als Untersetzer unter dem Teebecher?!',
    near: '{days} Tage!! Wer dann noch nicht fertig ist, liest im Flugzeug. Und ich sitze daneben!',
    tomorrow: 'Morgen geht’s los! Wer heute Nacht nicht liest, den hole ich persönlich!',
    today: 'Heute ist Abflug! Itterasshai, gute Reise und kommt heil zurück!',
    away: 'Ihr seid in Japan, und ich hüte so lange das Haus. Genießt jeden Tag und erzählt mir alles, wenn ihr wieder da seid!',
    over: 'Okaerinasai, willkommen zurück! Habt ihr alles aus dem Buch wiedererkannt?',
    done: 'Ihr habt beide das Quiz gemacht. Der Namahage zieht zufrieden ab … bis nächstes Silvester.',
  },
  // Kommt, wenn man den Namahage anklickt.
  grumbles: [
    'Grrr! Ein Kapitel. Jetzt. Sofort.',
    'Mein Name kommt von „namomi hagi“: Hitzeblasen abziehen. Die bekommt, wer zu lange faul am Feuer sitzt!',
    'Ich komme aus Oga in Akita. An Silvester klopfe ich dort an jede Tür.',
    'Seit 2018 bin ich UNESCO-Kulturerbe. Und hier liest trotzdem keiner?!',
    'Wer brav liest, dem bringe ich Glück fürs neue Jahr. Wer nicht … grrr.',
    'Die Familien in Oga bewirten mich mit Sake und Mochi. Ein Mochi würde mich jetzt milde stimmen …',
    'Hör auf, mich anzuklicken, und lies lieber weiter!',
  ],
};

// Kleine Hintergrundgeschichten zu Titeln und Preisen.
export const RANK_LORE = {
  Meijin: 'Meijin heißt „berühmter Mensch“ und ist der höchste Titel im japanischen Schach (Shogi) und im Go.',
  Shogun: 'Fast 700 Jahre lang regierten Shogune das Land. Der Kaiser hatte oft nur noch zeremonielle Aufgaben.',
  Samurai: 'Samurai heißt wörtlich „der Dienende“. Ihr Ehrenkodex hieß Bushido, der Weg des Kriegers.',
  Ronin: 'Ein Ronin ist ein Samurai ohne Herrn. Die 47 Ronin sind bis heute Volkshelden, ihre Gräber liegen am Tempel Sengaku-ji in Tokio.',
  Minarai: 'Minarai heißt „durch Zuschauen lernen“. So lernt man in Japan bis heute Handwerk, Kochen und die Teezeremonie.',
  Kankokyaku: 'Das Wort für Tourismus, Kanko, heißt wörtlich „das Licht anschauen“. Immerhin!',
};

export const PRIZE_LORE = {
  maneki: 'Eine Legende vom Tempel Gotoku-ji in Tokio: Eine Katze winkte einen Fürsten zu sich herein. Kurz danach schlug der Blitz genau dort ein, wo er eben noch gestanden hatte.',
  daruma: 'Wer sich etwas wünscht, malt dem Daruma ein Auge aus. Das zweite bekommt er erst, wenn der Wunsch in Erfüllung gegangen ist.',
  cranes: 'Wer tausend Papierkraniche faltet (Senbazuru), dem wird ein Wunsch erfüllt. Zwei sind schon mal ein Anfang.',
};

export const FAREWELL = { ja: 'いってらっしゃい', romaji: 'Itterasshai', de: 'Gute Reise und kommt gesund zurück!' };

/** Füllt {platzhalter} in einem Text aus. */
export function fill(text, values) {
  return text.replace(/\{(\w+)\}/g, (match, key) => (values[key] ?? match));
}

// Alle Illustrationen als SVG – frei nachempfunden im Stil der Ukiyo-e-Holzschnitte
// (z. B. Hokusais „Große Welle vor Kanagawa“), selbst gezeichnet, ohne Bilddateien.
import { seededRandom } from '../core/random.js';
import { raw } from './html.js';

const C = {
  ink: '#1d1a17',
  paper: '#f3ead6',
  foam: '#fbf6ea',
  ai900: '#13294b',
  ai700: '#1f3f6b',
  ai500: '#34618f',
  ai300: '#8eabc6',
  ai100: '#dbe5ea',
  shu: '#b8372c',
  kin: '#c79a3e',
  kinLight: '#f0d58a',
};

const n = (value) => Math.round(value * 10) / 10;

function cubic(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return [0, 1].map((k) => u ** 3 * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t ** 3 * p3[k]);
}

function cubicNormal(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const d = [0, 1].map((k) => 3 * u * u * (p1[k] - p0[k]) + 6 * u * t * (p2[k] - p1[k]) + 3 * t * t * (p3[k] - p2[k]));
  const length = Math.hypot(d[0], d[1]) || 1;
  return [d[1] / length, -d[0] / length];
}

/** Gischt entlang einer Kurve: weiße Schaumkugeln und gekrümmte „Krallen“ wie bei Hokusai. */
function foam(segments, seed, { density = 1, size = 1, claws = 0.6 } = {}) {
  const random = seededRandom(seed);
  const balls = [];
  const fingers = [];
  const claw = 'M 0 -4.5 C 9 -6 19 -4 24 3 C 27 8 22 12 18 8.5 C 20 5 15 1.5 10 2.6 C 6 3.4 3 4.4 0 4.5 Z';
  for (const { points, from = 0, to = 1, count, curl = 1 } of segments) {
    const total = Math.round(count * density);
    for (let i = 0; i < total; i += 1) {
      const t = from + ((to - from) * (i + random() * 0.7)) / total;
      const [x, y] = cubic(...points, t);
      const [nx, ny] = cubicNormal(...points, t);
      const offset = (1 + random() * 4) * size;
      const r = (4 + random() * 6) * size;
      balls.push(`<circle cx="${n(x + nx * offset)}" cy="${n(y + ny * offset)}" r="${n(r)}"/>`);
      if (random() < claws) {
        const scale = (0.8 + random() * 0.7) * size;
        const angle = (Math.atan2(ny, nx) * 180) / Math.PI + (random() - 0.5) * 30;
        const flip = curl < 0 ? ' scale(1 -1)' : '';
        fingers.push(`<path d="${claw}" transform="translate(${n(x + nx * offset * 0.5)} ${n(y + ny * offset * 0.5)}) rotate(${n(angle)}) scale(${n(scale)})${flip}"/>`);
      }
    }
  }
  return `<g fill="${C.foam}" stroke="${C.ai900}" stroke-width="${n(1.8 * size)}" stroke-linejoin="round">${fingers.join('')}${balls.join('')}</g>`;
}

function spray(seed, count, area) {
  const random = seededRandom(seed);
  const dots = [];
  for (let i = 0; i < count; i += 1) {
    const x = area.x + random() * area.w;
    const y = area.y + random() * area.h;
    dots.push(`<circle cx="${n(x)}" cy="${n(y)}" r="${n(1.6 + random() * 3.4)}"/>`);
  }
  return `<g fill="${C.foam}" opacity="0.95">${dots.join('')}</g>`;
}

const BIG_WAVE = {
  back: [[-10, 380], [40, 300], [110, 196], [210, 136]],
  crest: [[210, 136], [290, 88], [390, 72], [470, 96]],
  curl: [[470, 96], [530, 114], [560, 154], [548, 196]],
  lip: [[548, 196], [540, 226], [506, 238], [486, 218]],
};

const BIG_WAVE_PATH = [
  'M -10 560 L -10 380',
  'C 40 300 110 196 210 136',
  'C 290 88 390 72 470 96',
  'C 530 114 560 154 548 196',
  'C 540 226 506 238 486 218',
  'C 472 204 478 182 498 182',
  'C 468 172 428 178 400 206',
  'C 360 246 350 326 380 396',
  'C 410 466 480 520 580 560 Z',
].join(' ');

const SMALL_WAVE = {
  back: [[1010, 430], [960, 386], [900, 356], [850, 358]],
  curl: [[850, 358], [810, 360], [790, 378], [796, 398]],
};

const SMALL_WAVE_PATH = [
  'M 1010 560 L 1010 430',
  'C 960 386 900 356 850 358',
  'C 810 360 790 378 796 398',
  'C 800 414 818 416 826 406',
  'C 818 398 824 388 836 392',
  'C 872 404 884 470 872 560 Z',
].join(' ');

function cartouche() {
  const chars = ['日', '本', 'ク', 'イ', 'ズ'];
  return `
    <g class="cartouche">
      <rect x="30" y="30" width="58" height="216" fill="${C.foam}" stroke="${C.ink}" stroke-width="2.5"/>
      <rect x="36" y="36" width="46" height="204" fill="none" stroke="${C.ink}" stroke-width="1"/>
      ${chars.map((char, i) => `<text x="59" y="${78 + i * 38}" text-anchor="middle" font-size="31" class="art-kanji" fill="${C.ink}">${char}</text>`).join('')}
      <rect x="44" y="256" width="30" height="30" fill="${C.shu}" rx="2"/>
      <text x="59" y="278" text-anchor="middle" font-size="21" class="art-kanji" fill="${C.foam}">旅</text>
    </g>`;
}

/** Die große Heldengrafik der Startseite. */
export function waveHero() {
  const foregroundWaves = Array.from({ length: 9 }, (_, i) => {
    const x = -60 + i * 130;
    return `M ${x} 560 C ${x + 20} 520 ${x + 60} 500 ${x + 95} 506 C ${x + 120} 510 ${x + 130} 528 ${x + 120} 540 C ${x + 150} 520 ${x + 170} 540 ${x + 190} 560 Z`;
  }).join(' ');
  const foregroundFoam = Array.from({ length: 9 }, (_, i) => {
    const x = -60 + i * 130;
    return `M ${x + 22} 528 C ${x + 40} 510 ${x + 70} 502 ${x + 95} 508`;
  }).join(' ');

  return raw(`
  <svg class="wave-hero" viewBox="0 0 1000 560" role="img" aria-labelledby="wave-title" preserveAspectRatio="xMidYMid meet">
    <title id="wave-title">Eine riesige Welle im Stil japanischer Holzschnitte, dahinter der Berg Fuji und eine rote Sonne</title>
    <defs>
      <linearGradient id="sky-band" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${C.ai700}" stop-opacity="0.9"/>
        <stop offset="0.32" stop-color="${C.ai500}" stop-opacity="0.35"/>
        <stop offset="0.6" stop-color="${C.paper}" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="wave-body" x1="0" y1="1" x2="0.55" y2="0">
        <stop offset="0" stop-color="${C.ai900}"/>
        <stop offset="0.65" stop-color="${C.ai700}"/>
        <stop offset="1" stop-color="${C.ai500}"/>
      </linearGradient>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${C.ai300}"/>
        <stop offset="1" stop-color="${C.ai500}"/>
      </linearGradient>
      <clipPath id="big-wave-clip"><path d="${BIG_WAVE_PATH}"/></clipPath>
      <clipPath id="small-wave-clip"><path d="${SMALL_WAVE_PATH}"/></clipPath>
    </defs>

    <rect x="0" y="0" width="1000" height="560" fill="${C.paper}"/>
    <rect x="0" y="0" width="1000" height="300" fill="url(#sky-band)"/>

    <circle class="sun" cx="842" cy="118" r="52" fill="${C.shu}"/>

    <g class="mist" fill="${C.foam}" stroke="${C.ai300}" stroke-width="1" stroke-opacity="0.7">
      <rect x="610" y="184" width="210" height="18" rx="9"/>
      <rect x="760" y="206" width="190" height="16" rx="8"/>
    </g>

    <g class="fuji">
      <path d="M 590 338 L 702 230 Q 728 210 754 230 L 870 338 Z" fill="${C.ai700}"/>
      <path d="M 676 255 L 702 230 Q 728 210 754 230 L 781 256 L 770 250 L 760 262 L 748 251 L 737 265 L 726 252 L 714 264 L 703 250 L 690 261 Z" fill="${C.foam}"/>
    </g>
    <g fill="${C.foam}" stroke="${C.ai300}" stroke-width="1" stroke-opacity="0.7">
      <rect x="560" y="290" width="170" height="16" rx="8"/>
      <rect x="770" y="304" width="200" height="16" rx="8"/>
    </g>

    <rect x="0" y="334" width="1000" height="226" fill="url(#sea)"/>
    <g fill="none" stroke="${C.foam}" stroke-width="2" opacity="0.55">
      <path d="M 560 360 q 20 -10 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0"/>
      <path d="M 580 392 q 20 -10 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0"/>
    </g>

    <g class="small-wave">
      <path d="${SMALL_WAVE_PATH}" fill="url(#wave-body)"/>
      <g clip-path="url(#small-wave-clip)" fill="none" stroke="${C.ai300}" stroke-width="2.5" stroke-linecap="round" opacity="0.6">
        <path d="M 1010 470 C 960 420 910 392 860 394"/>
        <path d="M 1010 510 C 970 460 930 436 880 440"/>
      </g>
      <path d="M 1010 430 C 960 386 900 356 850 358 C 810 360 790 378 796 398" fill="none" stroke="${C.foam}" stroke-width="8"/>
      ${foam([
        { points: SMALL_WAVE.back, from: 0.2, to: 1, count: 14, curl: -1 },
        { points: SMALL_WAVE.curl, from: 0, to: 1, count: 8, curl: -1 },
      ], 'small-wave', { size: 0.65, claws: 0.7 })}
    </g>

    <g class="big-wave">
      <path d="${BIG_WAVE_PATH}" fill="url(#wave-body)"/>
      <g clip-path="url(#big-wave-clip)" fill="none" stroke-linecap="round">
        <g stroke="${C.ai300}" stroke-width="3" opacity="0.55">
          <path d="M 10 420 C 60 336 130 240 230 184 C 300 146 380 132 452 146"/>
          <path d="M 40 480 C 90 392 170 300 270 244 C 330 212 380 204 420 214"/>
          <path d="M 80 560 C 120 470 200 380 300 320 C 340 296 360 290 380 292"/>
        </g>
        <g stroke="${C.foam}" stroke-width="2" opacity="0.5">
          <path d="M 25 450 C 75 364 150 270 250 214 C 320 176 390 166 440 176"/>
          <path d="M 60 520 C 105 430 185 340 285 282 C 330 256 360 250 390 252"/>
        </g>
      </g>
      <path d="M -10 380 C 40 300 110 196 210 136 C 290 88 390 72 470 96 C 530 114 560 154 548 196 C 540 226 506 238 486 218" fill="none" stroke="${C.foam}" stroke-width="10"/>
      ${foam([
        { points: BIG_WAVE.back, from: 0.4, to: 1, count: 12 },
        { points: BIG_WAVE.crest, from: 0, to: 1, count: 26 },
        { points: BIG_WAVE.curl, from: 0, to: 1, count: 16 },
        { points: BIG_WAVE.lip, from: 0, to: 0.9, count: 8 },
      ], 'big-wave', { claws: 0.75 })}
      ${spray('spray', 46, { x: 430, y: 70, w: 230, h: 250 })}
    </g>

    <g class="boat" transform="rotate(-5 620 480)">
      <path d="M 486 470 C 560 488 680 490 770 466 L 764 480 C 680 506 560 504 492 486 Z" fill="${C.foam}" stroke="${C.ink}" stroke-width="2"/>
      <g fill="${C.ink}">
        ${[530, 566, 602, 638, 674, 710].map((x, i) => `<ellipse cx="${x}" cy="${471 + Math.sin(i * 1.3) * 1.5}" rx="6.5" ry="5.5"/>`).join('')}
      </g>
    </g>

    <g class="foreground-waves">
      <path d="${foregroundWaves}" fill="${C.ai700}"/>
      <path d="${foregroundFoam}" fill="none" stroke="${C.foam}" stroke-width="4" stroke-linecap="round"/>
    </g>

    ${cartouche()}
  </svg>`);
}

// ─── Familienwappen (Kamon) ──────────────────────────────────────────────

const CRESTS = {
  sakura: () => {
    const petal = 'M 0 -7 C -15 -15 -19 -31 -9 -40 L 0 -34 L 9 -40 C 19 -31 15 -15 0 -7 Z';
    return `${[0, 72, 144, 216, 288].map((angle) => `<path d="${petal}" transform="translate(50 50) rotate(${angle})" fill="currentColor"/>`).join('')}
      <circle cx="50" cy="50" r="6" fill="var(--crest-bg, ${C.foam})"/>
      ${[0, 72, 144, 216, 288].map((angle) => `<circle cx="50" cy="40" r="1.8" fill="var(--crest-bg, ${C.foam})" transform="rotate(${angle + 36} 50 50)"/>`).join('')}`;
  },
  fuji: () => `
      <path d="M 12 70 L 40 33 Q 50 24 60 33 L 88 70 Z" fill="currentColor"/>
      <path d="M 33 42.5 L 40 33 Q 50 24 60 33 L 67 42.5 L 62 40 L 56 46 L 50 40 L 44 46 L 38 40 Z" fill="var(--crest-bg, ${C.foam})"/>
      <path d="M 18 80 q 8 -7 16 0 t 16 0 t 16 0 t 16 0" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>`,
  nami: () => `
      ${[[50, 58], [30, 74], [70, 74]].map(([x, y]) => `
        <circle cx="${x}" cy="${y}" r="20" fill="var(--crest-bg, ${C.foam})"/>
        ${[19, 13, 7].map((r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="currentColor" stroke-width="3.5"/>`).join('')}`).join('')}`,
  sensu: () => `
      <path d="M 50 80 L 16 38 A 46 46 0 0 1 84 38 Z" fill="currentColor"/>
      <path d="M 50 80 L 39 66 A 14 14 0 0 1 61 66 Z" fill="var(--crest-bg, ${C.foam})"/>
      ${[-32, -16, 0, 16, 32].map((angle) => `<line x1="50" y1="64" x2="50" y2="26" stroke="var(--crest-bg, ${C.foam})" stroke-width="2" transform="rotate(${angle} 50 80)"/>`).join('')}`,
};

export function crest(kind = 'sakura', className = '') {
  const draw = CRESTS[kind] ?? CRESTS.sakura;
  return raw(`<svg class="crest ${className}" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="5"/>
    <g clip-path="url(#crest-clip)">${draw()}</g>
  </svg>`);
}

// ─── Joker ───────────────────────────────────────────────────────────────

const JOKER_ART = {
  katana: `
    <g transform="rotate(-42 32 32)">
      <path d="M 6 31 L 44 29.5 Q 56 29.5 60 32 Q 56 34 44 34 L 6 33.5 Z" fill="#e4e7ea" stroke="${C.ink}" stroke-width="1.5"/>
      <path d="M 8 32.6 L 52 32" stroke="${C.ai300}" stroke-width="1"/>
      <ellipse cx="6" cy="32" rx="2.4" ry="7" fill="${C.kin}" stroke="${C.ink}" stroke-width="1.5"/>
      <rect x="-18" y="28.6" width="22" height="7" rx="2" fill="${C.ink}"/>
      ${[-15, -10, -5, 0].map((x) => `<path d="M ${x} 32 l 2.2 -2.6 l 2.2 2.6 l -2.2 2.6 z" fill="${C.foam}"/>`).join('')}
    </g>`,
  omikuji: `
    <path d="M 20 6 H 44 V 58 H 26 L 20 52 Z" fill="${C.foam}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M 20 52 L 26 52 L 26 58" fill="none" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>
    <rect x="20" y="6" width="24" height="9" fill="${C.shu}" stroke="${C.ink}" stroke-width="2"/>
    <text x="32" y="42" text-anchor="middle" font-size="20" class="art-kanji" fill="${C.ink}">吉</text>`,
  daruma: `
    <path d="M 32 6 C 48 6 56 20 56 36 C 56 52 46 59 32 59 C 18 59 8 52 8 36 C 8 20 16 6 32 6 Z" fill="${C.shu}" stroke="${C.ink}" stroke-width="2"/>
    <ellipse cx="32" cy="29" rx="15" ry="13" fill="${C.foam}"/>
    <path d="M 20 22 q 5 -5 10 -1 M 34 21 q 5 -4 10 1" fill="none" stroke="${C.ink}" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="25.5" cy="28" r="4" fill="#fff" stroke="${C.ink}" stroke-width="1.5"/>
    <circle cx="38.5" cy="28" r="4" fill="#fff" stroke="${C.ink}" stroke-width="1.5"/>
    <path d="M 22 37 q 10 6 20 0" fill="none" stroke="${C.ink}" stroke-width="2" stroke-linecap="round"/>
    <path d="M 22 48 q 10 5 20 0" fill="none" stroke="${C.kin}" stroke-width="2.5" stroke-linecap="round"/>`,
};

export function jokerIcon(id) {
  return raw(`<svg class="joker-icon" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${JOKER_ART[id] ?? ''}</svg>`);
}

// ─── Bewertung: Ensō-Kreis (richtig) und Pinsel-Kreuz (falsch) ───────────

export function brushMark(correct) {
  const paths = correct
    ? ['M 64 16 C 96 18 112 44 108 70 C 104 98 76 112 52 106 C 26 100 12 76 16 52 C 20 30 38 16 58 15']
    : ['M 24 24 C 50 48 74 74 100 100', 'M 100 22 C 76 48 50 74 22 102'];
  return raw(`<svg class="brush-mark ${correct ? 'is-correct' : 'is-wrong'}" viewBox="0 0 124 124" aria-hidden="true" focusable="false">
    ${paths.map((d, i) => `<path class="brush-stroke" style="--i:${i}" d="${d}" pathLength="100"/>`).join('')}
  </svg>`);
}

// ─── Preise ──────────────────────────────────────────────────────────────

const sparkle = (x, y, s) => `<path d="M ${x} ${y - s} L ${x + s * 0.25} ${y - s * 0.25} L ${x + s} ${y} L ${x + s * 0.25} ${y + s * 0.25} L ${x} ${y + s} L ${x - s * 0.25} ${y + s * 0.25} L ${x - s} ${y} L ${x - s * 0.25} ${y - s * 0.25} Z" fill="${C.kin}"/>`;

const TROPHIES = {
  maneki: `
    <defs>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${C.kinLight}"/>
        <stop offset="0.55" stop-color="${C.kin}"/>
        <stop offset="1" stop-color="#8a6520"/>
      </linearGradient>
    </defs>
    ${sparkle(30, 40, 9)}${sparkle(176, 30, 11)}${sparkle(184, 120, 7)}
    <rect x="38" y="206" width="124" height="30" rx="3" fill="#3a2a1f"/>
    <rect x="70" y="213" width="60" height="16" rx="2" fill="url(#gold)"/>
    <text x="100" y="226" text-anchor="middle" font-size="13" class="art-kanji" fill="#3a2a1f">優勝</text>
    <path d="M 52 206 C 40 170 50 130 100 128 C 150 130 160 170 148 206 Z" fill="url(#gold)" stroke="#6d4f18" stroke-width="2"/>
    <path d="M 128 140 C 140 126 146 100 146 78" fill="none" stroke="url(#gold)" stroke-width="22" stroke-linecap="round"/>
    <circle cx="146" cy="70" r="15" fill="url(#gold)" stroke="#6d4f18" stroke-width="2"/>
    <path d="M 139 62 v 6 M 146 59 v 7 M 153 62 v 6" stroke="#6d4f18" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M 62 52 L 70 20 L 92 46 Z" fill="url(#gold)" stroke="#6d4f18" stroke-width="2" stroke-linejoin="round"/>
    <path d="M 138 52 L 130 20 L 108 46 Z" fill="url(#gold)" stroke="#6d4f18" stroke-width="2" stroke-linejoin="round"/>
    <path d="M 68 46 L 71 30 L 82 43 Z M 132 46 L 129 30 L 118 43 Z" fill="${C.shu}" opacity="0.8"/>
    <ellipse cx="100" cy="84" rx="50" ry="44" fill="url(#gold)" stroke="#6d4f18" stroke-width="2"/>
    <path d="M 76 82 q 7 -8 14 0 M 110 82 q 7 -8 14 0" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
    <path d="M 96 94 h 8 l -4 5 z" fill="${C.shu}"/>
    <path d="M 92 103 q 4 4 8 0 q 4 4 8 0" fill="none" stroke="${C.ink}" stroke-width="2" stroke-linecap="round"/>
    <path d="M 60 92 h -18 M 61 99 l -16 5 M 140 92 h 18 M 139 99 l 16 5" stroke="#6d4f18" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M 62 122 Q 100 140 138 122" fill="none" stroke="${C.shu}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="100" cy="136" r="8" fill="${C.kinLight}" stroke="#6d4f18" stroke-width="1.6"/>
    <path d="M 95 137 h 10" stroke="#6d4f18" stroke-width="1.4"/>
    <ellipse cx="72" cy="174" rx="18" ry="24" fill="${C.kinLight}" stroke="#6d4f18" stroke-width="2"/>
    <path d="M 64 166 h 16 M 64 174 h 16 M 64 182 h 16" stroke="#8a6520" stroke-width="1.4"/>
    <ellipse cx="80" cy="66" rx="10" ry="5" fill="#fff" opacity="0.45"/>`,
  daruma: `
    <path d="M 100 20 C 150 20 178 66 178 120 C 178 176 142 204 100 204 C 58 204 22 176 22 120 C 22 66 50 20 100 20 Z" fill="${C.shu}" stroke="${C.ink}" stroke-width="3"/>
    <ellipse cx="100" cy="94" rx="50" ry="44" fill="${C.foam}" stroke="${C.ink}" stroke-width="2"/>
    <path d="M 62 70 q 14 -16 32 -4 M 106 66 q 18 -12 32 4" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="80" cy="90" r="14" fill="#fff" stroke="${C.ink}" stroke-width="2.5"/>
    <circle cx="80" cy="90" r="10" fill="${C.ink}"/>
    <circle cx="120" cy="90" r="14" fill="#fff" stroke="${C.ink}" stroke-width="2.5"/>
    <path d="M 72 116 q 14 -8 28 0 q 14 -8 28 0" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>
    <path d="M 78 126 q 22 14 44 0" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
    <text x="100" y="180" text-anchor="middle" font-size="38" class="art-kanji" fill="${C.kin}">福</text>
    <ellipse cx="62" cy="54" rx="14" ry="6" fill="#fff" opacity="0.3" transform="rotate(-30 62 54)"/>`,
  cranes: `
    <g transform="translate(6 40)">
      <polygon points="20,96 70,78 120,96 70,110" fill="${C.shu}"/>
      <polygon points="52,90 98,6 92,90" fill="#d9574b"/>
      <polygon points="70,92 98,6 104,94" fill="${C.shu}"/>
      <polygon points="20,96 0,40 34,90" fill="#d9574b"/>
      <polygon points="0,40 -8,52 6,46" fill="${C.shu}"/>
      <polygon points="120,96 146,46 114,90" fill="#d9574b"/>
      <g fill="none" stroke="${C.ink}" stroke-width="1.5" stroke-linejoin="round">
        <polygon points="20,96 70,78 120,96 70,110"/><polygon points="52,90 98,6 92,90"/><polygon points="70,92 98,6 104,94"/>
        <polygon points="20,96 0,40 34,90"/><polygon points="120,96 146,46 114,90"/>
      </g>
    </g>
    <g transform="translate(194 40) scale(-1 1)">
      <polygon points="20,96 70,78 120,96 70,110" fill="${C.ai500}"/>
      <polygon points="52,90 98,6 92,90" fill="#5d86b2"/>
      <polygon points="70,92 98,6 104,94" fill="${C.ai500}"/>
      <polygon points="20,96 0,40 34,90" fill="#5d86b2"/>
      <polygon points="0,40 -8,52 6,46" fill="${C.ai500}"/>
      <polygon points="120,96 146,46 114,90" fill="#5d86b2"/>
      <g fill="none" stroke="${C.ink}" stroke-width="1.5" stroke-linejoin="round">
        <polygon points="20,96 70,78 120,96 70,110"/><polygon points="52,90 98,6 92,90"/><polygon points="70,92 98,6 104,94"/>
        <polygon points="20,96 0,40 34,90"/><polygon points="120,96 146,46 114,90"/>
      </g>
    </g>
    <path d="M 100 196 C 96 190 86 186 86 178 C 86 172 94 170 100 176 C 106 170 114 172 114 178 C 114 186 104 190 100 196 Z" fill="${C.shu}"/>`,
};

export function trophy(kind) {
  return raw(`<svg class="trophy trophy--${kind}" viewBox="0 0 200 240" aria-hidden="true" focusable="false">${TROPHIES[kind] ?? ''}</svg>`);
}

// ─── Kleinigkeiten ───────────────────────────────────────────────────────

/** Rotes Namenssiegel (Hanko) mit senkrechten Schriftzeichen. */
export function seal(text, className = '') {
  return raw(`<span class="seal ${className}" aria-hidden="true">${[...text].map((char) => `<span>${char}</span>`).join('')}</span>`);
}

/** Herabfallende Kirschblüten (für das Duell-Finale). */
export function sakuraPetals(count = 18) {
  const random = seededRandom('petals');
  return raw(`<div class="petals" aria-hidden="true">${Array.from({ length: count }, () => {
    const style = `--x:${n(random() * 100)}%;--delay:${n(random() * 6)}s;--duration:${n(6 + random() * 6)}s;--size:${n(10 + random() * 10)}px;--drift:${n(-60 + random() * 120)}px`;
    return `<span class="petal" style="${style}"></span>`;
  }).join('')}</div>`);
}

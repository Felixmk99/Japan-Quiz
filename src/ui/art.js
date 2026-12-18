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

// ─── Mama und Papa im Boot (Karikatur) ────────────────────────────────────
// Die beiden reiten auf der Welle nach Japan – natürlich mit Selfie.
// Das Segel ist das Buch, der Koffer ist schon gepackt.

const TRAVELERS = {
  skin: '#f1c39c',
  skinShade: '#e0a57d',
  cheek: '#e98a7a',
  papaHair: '#dcd5c6',
  mamaHair: '#7b4a2b',
  headband: '#cf3f7c',
};

function parentsInBoat() {
  const freckles = (points) => points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.9" fill="#b9784f" opacity="0.7"/>`).join('');
  return `
  <g class="parents">
    <path d="M 338 150 L 340 18" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>
    <g class="book-sail">
      <path d="M 346 30 C 368 34 390 30 410 22 C 406 52 408 84 416 114 C 394 122 370 124 346 120 Z" fill="${C.foam}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M 408 40 C 406 64 408 90 413 110 M 404 34 C 402 60 404 88 410 112" fill="none" stroke="${C.ink}" stroke-width="0.9" opacity="0.5"/>
      <path d="M 340 26 C 362 30 384 26 404 18 C 400 48 402 80 410 110 C 388 118 364 120 340 116 Z" fill="${C.shu}" stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M 346 30 C 366 34 384 30 398 24" fill="none" stroke="${C.kinLight}" stroke-width="2"/>
      <path d="M 346 110 C 366 113 386 111 402 105" fill="none" stroke="${C.kinLight}" stroke-width="2"/>
      <text x="373" y="78" text-anchor="middle" class="art-kanji" font-size="27" fill="${C.foam}" transform="rotate(-4 373 70)">日本</text>
      <text x="373" y="98" text-anchor="middle" class="art-label" font-weight="700" font-size="10" letter-spacing="2" fill="${C.kinLight}" transform="rotate(-4 373 94)">JAPAN</text>
    </g>
    <path d="M 340 18 C 352 12 362 22 376 15 L 377 33 C 364 40 352 30 341 36 Z" fill="${C.foam}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="358" cy="25" r="5.2" fill="${C.shu}"/>
    <g class="suitcase">
      <rect x="40" y="104" width="46" height="40" rx="6" fill="${C.ai500}" stroke="${C.ink}" stroke-width="2.5"/>
      <path d="M 54 104 L 54 96 Q 63 90 72 96 L 72 104" fill="none" stroke="${C.ink}" stroke-width="3"/>
      <path d="M 50 104 L 50 144 M 76 104 L 76 144" stroke="${C.ai900}" stroke-width="2"/>
      <circle cx="63" cy="122" r="8" fill="${C.foam}" stroke="${C.ink}" stroke-width="1.5"/>
      <circle cx="63" cy="122" r="3.6" fill="${C.shu}"/>
    </g>
    <path d="M 104 156 C 104 124 122 106 150 104 C 176 106 192 122 196 156 Z" fill="${C.ink}"/>
    <path d="M 116 124 L 84 70" stroke="${C.ink}" stroke-width="15" stroke-linecap="round"/>
    <path d="M 86 74 L 78 60" stroke="${TRAVELERS.skin}" stroke-width="11" stroke-linecap="round"/>
    <g transform="rotate(-24 72 46)">
      <rect x="62" y="28" width="20" height="34" rx="4" fill="${C.ink}"/>
      <circle cx="68" cy="34" r="2.6" fill="${C.ai300}" stroke="${C.foam}" stroke-width="0.8"/>
      <circle cx="75" cy="34" r="1.4" fill="${C.kinLight}"/>
    </g>
    <circle cx="80" cy="60" r="7" fill="${TRAVELERS.skin}" stroke="${C.ink}" stroke-width="1.5"/>
    <g class="flash" fill="${C.kinLight}" stroke="${C.kin}" stroke-width="1">
      <path d="M 52 22 L 55 30 L 63 33 L 55 36 L 52 44 L 49 36 L 41 33 L 49 30 Z"/>
    </g>
    <path d="M 186 158 C 186 128 204 112 226 110 C 250 112 266 128 270 158 Z" fill="${C.shu}" stroke="${C.ink}" stroke-width="2"/>
    <g fill="none" stroke="#8f2a21" stroke-width="1.6" stroke-linecap="round">
      <path d="M 194 132 C 214 128 240 128 262 134"/>
      <path d="M 190 146 C 214 142 242 142 266 148"/>
    </g>
    <path d="M 226 112 L 226 158" stroke="#8f2a21" stroke-width="1.6"/>
    <path d="M 258 130 L 280 96" stroke="${C.shu}" stroke-width="13" stroke-linecap="round"/>
    <g transform="rotate(14 284 88)">
      <rect x="277" y="62" width="6.5" height="22" rx="3.2" fill="${TRAVELERS.skin}" stroke="${C.ink}" stroke-width="1.5" transform="rotate(-12 280 84)"/>
      <rect x="286" y="62" width="6.5" height="22" rx="3.2" fill="${TRAVELERS.skin}" stroke="${C.ink}" stroke-width="1.5" transform="rotate(12 289 84)"/>
      <ellipse cx="285" cy="90" rx="10" ry="9" fill="${TRAVELERS.skin}" stroke="${C.ink}" stroke-width="1.5"/>
    </g>
    <g transform="rotate(-10 224 84)">
      <path d="M 198 76 C 194 50 212 38 232 40 C 252 42 262 52 272 56 C 280 58 288 56 296 52 C 290 60 284 64 276 66 C 286 68 294 70 302 68 C 294 78 280 80 268 80 C 270 96 266 112 256 120 L 204 118 C 196 106 197 90 198 76 Z" fill="${TRAVELERS.mamaHair}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M 262 54 C 274 60 284 60 292 56 M 266 72 C 278 74 290 74 298 70" fill="none" stroke="${C.ink}" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>
      <ellipse cx="226" cy="84" rx="23" ry="27" fill="${TRAVELERS.skin}" stroke="${C.ink}" stroke-width="2"/>
      <circle cx="248" cy="92" r="1.8" fill="${C.foam}" stroke="${C.ink}" stroke-width="0.8"/>
      <path d="M 203 78 C 204 58 222 50 246 60 C 236 60 226 66 220 74 C 214 70 208 72 203 78 Z" fill="${TRAVELERS.mamaHair}" stroke="${C.ink}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M 201 70 C 214 52 238 48 252 62 L 250 72 C 236 60 216 62 204 80 Z" fill="${TRAVELERS.headband}" stroke="${C.ink}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M 206 82 C 214 78 222 80 226 84 C 230 80 240 78 248 82 C 248 90 242 94 236 93 C 230 92 228 89 226 88 C 224 89 220 93 214 93 C 208 93 205 88 206 82 Z" fill="${C.ink}"/>
      <path d="M 211 84 L 218 84 M 233 84 L 240 84" stroke="${C.ai300}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M 213 99 Q 226 114 240 99 Q 226 104 213 99 Z" fill="${C.foam}" stroke="${C.ink}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M 225 98.5 L 225 102.5" stroke="${C.ink}" stroke-width="0.8" opacity="0.5"/>
      <circle cx="210" cy="98" r="4.5" fill="${TRAVELERS.cheek}" opacity="0.45"/>
      <circle cx="243" cy="98" r="4.5" fill="${TRAVELERS.cheek}" opacity="0.45"/>
      ${freckles([[214, 95], [217, 97], [236, 95], [239, 97], [227, 93]])}
    </g>
    <g transform="rotate(6 152 74)">
      <ellipse cx="127" cy="78" rx="5" ry="8" fill="${TRAVELERS.skinShade}" stroke="${C.ink}" stroke-width="1.6"/>
      <ellipse cx="152" cy="76" rx="26" ry="30" fill="${TRAVELERS.skin}" stroke="${C.ink}" stroke-width="2"/>
      <path d="M 128 82 C 130 98 140 106 152 106 C 164 106 174 98 176 82 C 170 92 162 94 152 93 C 142 94 134 92 128 82 Z" fill="${TRAVELERS.papaHair}" opacity="0.85"/>
      <path d="M 128 64 C 126 52 130 44 136 42 L 134 34 L 144 39 L 146 28 L 154 37 L 160 27 L 164 38 L 174 32 L 172 44 L 184 43 L 176 52 C 178 56 178 60 176 64 C 168 54 150 50 128 64 Z" fill="${TRAVELERS.papaHair}" stroke="${C.ink}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M 128 70 L 176 70" stroke="${C.ink}" stroke-width="1.4"/>
      <rect x="133" y="67" width="17" height="11" rx="3.5" fill="${C.ink}"/>
      <rect x="155" y="67" width="17" height="11" rx="3.5" fill="${C.ink}"/>
      <path d="M 136 70 L 141 70 M 158 70 L 163 70" stroke="${C.ai300}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M 153 79 C 156 84 156 87 151 88" fill="none" stroke="${C.ink}" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M 138 92 Q 152 105 167 91 Q 152 97 138 92 Z" fill="${C.foam}" stroke="${C.ink}" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="136" cy="86" r="4.5" fill="${TRAVELERS.cheek}" opacity="0.5"/>
      <circle cx="169" cy="86" r="4.5" fill="${TRAVELERS.cheek}" opacity="0.5"/>
      ${freckles([[140, 82], [143, 84], [162, 82], [165, 84], [150, 60], [157, 62]])}
    </g>
    <path d="M 14 138 C 120 158 262 160 346 142 C 368 136 382 122 392 102 C 396 112 394 124 388 132 C 372 160 340 176 300 182 C 220 192 108 188 42 172 C 26 166 16 154 14 138 Z" fill="${C.foam}" stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M 16 146 C 120 166 262 168 350 150 C 368 146 380 134 390 118" fill="none" stroke="${C.shu}" stroke-width="5"/>
    <g fill="none" stroke="${C.ink}" stroke-width="1.4" opacity="0.45">
      <path d="M 40 164 C 120 178 250 180 330 166"/>
    </g>
  </g>`;
}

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
    <title id="wave-title">Eine riesige Welle im Stil japanischer Holzschnitte, dahinter der Berg Fuji und eine rote Sonne. Vorne reiten Mama und Papa im Boot auf der Welle nach Japan, mit Koffer, dem Buch als Segel und einem Selfie.</title>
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

    <g class="boat">
      <g transform="translate(398 288) rotate(-4 215 150) scale(1.08)">${parentsInBoat()}</g>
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

// Porträt-Wappen in Farbe: eine kokette Geisha und ein grimmiger Samurai.
const SKIN = { geisha: '#fffaf2', samurai: '#f0cfa4' };

const sakuraBlossom = (x, y, r, fill) => [0, 72, 144, 216, 288]
  .map((angle) => `<ellipse cx="${x}" cy="${n(y - r * 0.55)}" rx="${n(r * 0.42)}" ry="${n(r * 0.6)}" fill="${fill}" transform="rotate(${angle} ${x} ${y})"/>`)
  .join('') + `<circle cx="${x}" cy="${y}" r="${n(r * 0.22)}" fill="${C.kin}"/>`;

CRESTS.geisha = () => `
  <circle cx="50" cy="50" r="50" fill="#f3d3cf"/>
  ${sakuraBlossom(17, 30, 6, '#fbe9e6')}${sakuraBlossom(84, 62, 5, '#fbe9e6')}${sakuraBlossom(22, 64, 3.5, '#fbe9e6')}
  <path d="M 4 100 Q 8 84 33 79 L 50 99 L 67 79 Q 92 84 96 100 Z" fill="${C.shu}"/>
  ${[[20, 90], [30, 96], [80, 90], [72, 96], [88, 97]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="${C.foam}"/>`).join('')}
  <path d="M 43 66 L 43 82 L 50 94 L 57 82 L 57 66 Z" fill="${SKIN.geisha}"/>
  <path d="M 33 79 L 50 99 L 67 79" fill="none" stroke="${C.foam}" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M 36.5 79.5 L 50 95 L 63.5 79.5" fill="none" stroke="${C.kin}" stroke-width="1.4" stroke-linejoin="round"/>
  <ellipse cx="30" cy="54" rx="10" ry="14" fill="${C.ink}"/>
  <ellipse cx="70" cy="54" rx="10" ry="14" fill="${C.ink}"/>
  <ellipse cx="50" cy="36" rx="24" ry="15" fill="${C.ink}"/>
  <ellipse cx="40" cy="19" rx="10.5" ry="7.5" fill="${C.ink}"/>
  <ellipse cx="60" cy="19" rx="10.5" ry="7.5" fill="${C.ink}"/>
  <rect x="45.5" y="12" width="9" height="15" rx="2" fill="${C.shu}"/>
  ${[[48, 15], [52, 18], [48, 21], [52, 24]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.9" fill="${C.foam}"/>`).join('')}
  <path d="M 37 29 Q 50 22 63 29" fill="none" stroke="${C.kin}" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="50" cy="56" rx="16" ry="19" fill="${SKIN.geisha}" stroke="#dcc6b4" stroke-width="0.8"/>
  <path d="M 33.5 52 C 33 38 41 32.5 50 32.5 C 59 32.5 67 38 66.5 52 C 63 44.5 57 41 53 42 L 50 46 L 47 42 C 43 41 37 44.5 33.5 52 Z" fill="${C.ink}"/>
  <path d="M 66 31 L 79 21" stroke="${C.kin}" stroke-width="1.6" stroke-linecap="round"/>
  ${sakuraBlossom(79, 21, 6, '#ea8a9c')}
  ${[70, 73.5, 77].map((x, i) => `<path d="M ${x} 27 V ${36 + i * 2}" stroke="${C.kin}" stroke-width="0.8"/><rect x="${x - 1.1}" y="${36 + i * 2}" width="2.2" height="3" fill="${C.kin}"/>`).join('')}
  <path d="M 38.5 50.5 Q 42.5 47.5 46.5 49.5" fill="none" stroke="${C.ink}" stroke-width="1.1" stroke-linecap="round"/>
  <path d="M 53.5 48.5 Q 57.5 45 61.5 47.5" fill="none" stroke="${C.ink}" stroke-width="1.1" stroke-linecap="round"/>
  <path d="M 39 56 Q 42.5 53 46.5 55.5" fill="none" stroke="${C.ink}" stroke-width="1.7" stroke-linecap="round"/>
  <path d="M 38 56.5 L 36.5 57.8 M 39.6 57.2 L 38.8 58.8" stroke="${C.ink}" stroke-width="0.8" stroke-linecap="round"/>
  <path d="M 53 55 Q 57 51 61.5 54 Q 57 56.8 53 55 Z" fill="${C.ink}"/>
  <circle cx="56.3" cy="54" r="0.8" fill="#fff"/>
  <path d="M 61 53.8 L 64 52.3" stroke="${C.shu}" stroke-width="1.2" stroke-linecap="round"/>
  <ellipse cx="40.5" cy="62" rx="4" ry="2.3" fill="#f2a3a6" opacity="0.75"/>
  <ellipse cx="59.5" cy="62" rx="4" ry="2.3" fill="#f2a3a6" opacity="0.75"/>
  <path d="M 50 57.5 q 1.2 2.6 -0.6 3.4" fill="none" stroke="#d8bba6" stroke-width="0.9" stroke-linecap="round"/>
  <path d="M 46.8 66.6 Q 48.6 65 50 66.4 Q 51.4 65 53.2 66.6 Q 50 70.4 46.8 66.6 Z" fill="${C.shu}"/>
  <g transform="rotate(-18 79 95)">
    <path d="M 79 95 L 59 80 A 25 25 0 0 1 79 70 Z" fill="${C.kinLight}" stroke="${C.ink}" stroke-width="0.9" stroke-linejoin="round"/>
    ${[0.25, 0.5, 0.75].map((t) => { const a = Math.PI + Math.atan2(-15, -20) * (1 - t) + (Math.PI / 2) * t; return `<path d="M 79 95 L ${n(79 + 25 * Math.cos(a))} ${n(95 + 25 * Math.sin(a))}" stroke="#b08530" stroke-width="0.7"/>`; }).join('')}
    <circle cx="71" cy="80" r="3.4" fill="${C.shu}"/>
  </g>`;

CRESTS.samurai = () => `
  <circle cx="50" cy="50" r="50" fill="${C.ai100}"/>
  <path d="M 4 100 Q 10 85 30 83 L 70 83 Q 90 85 96 100 Z" fill="${C.ink}"/>
  ${[88, 94].map((y) => `<path d="M 12 ${y} H 88" stroke="${C.shu}" stroke-width="1.6" stroke-dasharray="3 2"/>`).join('')}
  <path d="M 25 44 L 75 44 L 89 82 Q 50 90 11 82 Z" fill="${C.ai700}"/>
  ${[55, 64, 73].map((y) => `<path d="M ${n(25 - (y - 44) * 0.37)} ${y} Q 50 ${y + 5} ${n(75 + (y - 44) * 0.37)} ${y}" fill="none" stroke="${C.kin}" stroke-width="1.3"/>`).join('')}
  <ellipse cx="50" cy="57" rx="15.5" ry="18" fill="${SKIN.samurai}"/>
  <path d="M 25 46 C 25 22 36 12 50 12 C 64 12 75 22 75 46 Z" fill="${C.ai900}"/>
  ${[-16, -8, 0, 8, 16].map((dx) => `<path d="M ${50 + dx} 13.5 Q ${50 + dx * 1.45} 28 ${50 + dx * 1.5} 44" fill="none" stroke="${C.ai500}" stroke-width="1"/>`).join('')}
  ${[[37, 40], [44, 38.6], [56, 38.6], [63, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="${C.kin}"/>`).join('')}
  <path d="M 26 38 L 12 31 L 14 49 L 27 47 Z" fill="${C.shu}" stroke="${C.kin}" stroke-width="1.2" stroke-linejoin="round"/>
  <path d="M 74 38 L 88 31 L 86 49 L 73 47 Z" fill="${C.shu}" stroke="${C.kin}" stroke-width="1.2" stroke-linejoin="round"/>
  <path d="M 24 43 Q 50 35 76 43 L 74 48 Q 50 41.5 26 48 Z" fill="${C.ink}" stroke="${C.kin}" stroke-width="0.9"/>
  <path d="M 47.5 31 C 38 27 29 18 25 4 C 32 13 41 21 50.5 26 Z" fill="${C.kin}" stroke="#7a5a1c" stroke-width="0.8" stroke-linejoin="round"/>
  <path d="M 52.5 31 C 62 27 71 18 75 4 C 68 13 59 21 49.5 26 Z" fill="${C.kin}" stroke="#7a5a1c" stroke-width="0.8" stroke-linejoin="round"/>
  <circle cx="50" cy="30" r="4.6" fill="${C.shu}" stroke="${C.kin}" stroke-width="1.4"/>
  <path d="M 36.5 48.8 L 47 51.6" stroke="${C.ink}" stroke-width="2.8" stroke-linecap="round"/>
  <path d="M 63.5 48.8 L 53 51.6" stroke="${C.ink}" stroke-width="2.8" stroke-linecap="round"/>
  <ellipse cx="42.5" cy="54.6" rx="3.9" ry="2.4" fill="#fff" stroke="${C.ink}" stroke-width="0.8"/>
  <ellipse cx="57.5" cy="54.6" rx="3.9" ry="2.4" fill="#fff" stroke="${C.ink}" stroke-width="0.8"/>
  <circle cx="44.6" cy="54.8" r="1.5" fill="${C.ink}"/>
  <circle cx="59.6" cy="54.8" r="1.5" fill="${C.ink}"/>
  <path d="M 34.5 59.5 C 40 58 45 59.5 50 58.5 C 55 59.5 60 58 65.5 59.5 L 66 68 C 64.5 78 57 83.5 50 83.5 C 43 83.5 35.5 78 34 68 Z" fill="${C.shu}" stroke="${C.ink}" stroke-width="0.9"/>
  <path d="M 37.5 64 q 2 3 1 6 M 62.5 64 q -2 3 -1 6" fill="none" stroke="#8c241c" stroke-width="0.9" stroke-linecap="round"/>
  <path d="M 47 58.5 Q 50 53 53 58.5 Q 54.5 63.5 50 64.5 Q 45.5 63.5 47 58.5 Z" fill="#c9473b" stroke="${C.ink}" stroke-width="0.8"/>
  <path d="M 42.5 72.5 Q 50 76.5 57.5 72.5 Q 55 79.5 50 79.5 Q 45 79.5 42.5 72.5 Z" fill="${C.ink}"/>
  ${[44.8, 47.6, 50.4, 53.2].map((x) => `<rect x="${x}" y="73.2" width="2.3" height="2.6" rx="0.4" fill="#fffdf6"/>`).join('')}
  <path d="M 50 65.5 C 45 63.5 39 64 33.5 68.5 C 30 71 27.5 69.5 27.8 67 C 28.3 71.5 33 73 37.5 70 C 41.5 67.8 46 68.4 50 69.3 C 54 68.4 58.5 67.8 62.5 70 C 67 73 71.7 71.5 72.2 67 C 72.5 69.5 70 71 66.5 68.5 C 61 64 55 63.5 50 65.5 Z" fill="#f7f1e3" stroke="${C.ink}" stroke-width="0.8" stroke-linejoin="round"/>
  <path d="M 46.5 82 Q 50 92 53.5 82 Z" fill="#f7f1e3" stroke="${C.ink}" stroke-width="0.8"/>
  <path d="M 70.5 52 q 2.2 3.2 0 4.6 q -2.2 -1.4 0 -4.6 Z" fill="#9fd0ea" stroke="${C.ai500}" stroke-width="0.6"/>`;

export const PORTRAIT_CRESTS = ['geisha', 'samurai'];

export function crest(kind = 'sakura', className = '') {
  const draw = CRESTS[kind] ?? CRESTS.sakura;
  const portrait = PORTRAIT_CRESTS.includes(kind);
  return raw(`<svg class="crest ${portrait ? 'crest--portrait' : ''} ${className}" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <g clip-path="url(#crest-clip)">${draw()}</g>
    ${portrait ? `<circle cx="50" cy="50" r="42.6" fill="none" stroke="${C.kin}" stroke-width="1.2"/>` : ''}
    <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="5"/>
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

// ─── Bewertung: Ensō-Kreis (richtig), Dreieck (teilweise), Pinsel-Kreuz (falsch) ─

const BRUSH_PATHS = {
  correct: ['M 64 16 C 96 18 112 44 108 70 C 104 98 76 112 52 106 C 26 100 12 76 16 52 C 20 30 38 16 58 15'],
  partial: ['M 62 18 C 74 40 90 70 104 98 C 78 100 46 101 18 99 C 32 70 46 44 60 21'],
  wrong: ['M 24 24 C 50 48 74 74 100 100', 'M 100 22 C 76 48 50 74 22 102'],
};

/** mark: 'correct' | 'partial' | 'wrong' (true/false geht auch). */
export function brushMark(mark) {
  const kind = mark === true ? 'correct' : mark === false ? 'wrong' : mark;
  const paths = BRUSH_PATHS[kind] ?? BRUSH_PATHS.wrong;
  return raw(`<svg class="brush-mark is-${kind}" viewBox="0 0 124 124" aria-hidden="true" focusable="false">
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

// ─── Taiko-Trommel für den Trommelwirbel ─────────────────────────────────

/** Ein Tomoe (Komma) des Mitsudomoe-Wappens; drei davon, gedreht, ergeben den Wirbel. */
function tomoe(radius) {
  const tail = [radius * Math.sin((2 * Math.PI) / 3), radius * 0.5];
  const half = radius / 2;
  return `M 0 ${-radius} A ${radius} ${radius} 0 0 1 ${n(tail[0])} ${n(tail[1])} A ${half} ${half} 0 0 1 0 0 A ${half} ${half} 0 0 0 0 ${-radius} Z`;
}

/** Taiko von vorne, mit Mitsudomoe auf dem Fell und zwei Schlegeln (Bachi). */
export function taiko(className = '') {
  const rivets = Array.from({ length: 18 }, (_, i) => {
    const angle = (i / 18) * Math.PI * 2;
    return `<circle cx="${n(100 + Math.cos(angle) * 67)}" cy="${n(112 + Math.sin(angle) * 67)}" r="3"/>`;
  }).join('');
  const stick = (x1, y1, x2, y2) => `
    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.ink}" stroke-width="12" stroke-linecap="round"/>
    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#dcbf8f" stroke-width="7" stroke-linecap="round"/>`;
  const comma = tomoe(34);
  return raw(`<svg class="taiko ${className}" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
    <g class="taiko__legs" stroke="${C.ink}" stroke-width="3" fill="#3a2a1f">
      <polygon points="52,160 64,166 46,198 34,196"/><polygon points="148,160 136,166 154,198 166,196"/>
    </g>
    <g class="taiko__drum">
      <circle cx="100" cy="112" r="78" fill="#8a4a26" stroke="${C.ink}" stroke-width="3"/>
      <circle cx="100" cy="112" r="72" fill="none" stroke="#6d3519" stroke-width="5"/>
      <g fill="${C.kin}" stroke="${C.ink}" stroke-width="0.8">${rivets}</g>
      <circle cx="100" cy="112" r="60" fill="${C.foam}" stroke="${C.ink}" stroke-width="2.5"/>
      <g transform="translate(100 112)" fill="${C.shu}" stroke="${C.foam}" stroke-width="3.5" stroke-linejoin="round">
        ${[0, 120, 240].map((angle) => `<path d="${comma}" transform="rotate(${angle})"/>`).join('')}
      </g>
    </g>
    <g class="taiko__bachi taiko__bachi--left">${stick(18, 14, 66, 70)}</g>
    <g class="taiko__bachi taiko__bachi--right">${stick(182, 14, 134, 70)}</g>
  </svg>`);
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

// ─── Namahage: der Dämon, der aufpasst, dass gelesen wird ────────────────

/** Strohmähne als Zacken rund um einen Mittelpunkt. */
function strawRuff(seed, cx, cy, inner, outer, count, fill) {
  const random = seededRandom(seed);
  const points = [];
  for (let i = 0; i < count * 2; i += 1) {
    const angle = (i / (count * 2)) * Math.PI * 2 + random() * 0.06;
    const radius = i % 2 === 0 ? outer * (0.88 + random() * 0.2) : inner * (0.92 + random() * 0.12);
    points.push(`${n(cx + Math.cos(angle) * radius)},${n(cy + Math.sin(angle) * radius * 1.08)}`);
  }
  return `<polygon points="${points.join(' ')}" fill="${fill}" stroke="#7d5f22" stroke-width="1.2" stroke-linejoin="round"/>`;
}

function strawStrands(seed, cx, cy, from, to, count) {
  const random = seededRandom(seed);
  return Array.from({ length: count }, () => {
    const angle = random() * Math.PI * 2;
    const start = from + random() * 10;
    const end = to - random() * 14;
    return `M ${n(cx + Math.cos(angle) * start)} ${n(cy + Math.sin(angle) * start * 1.08)} L ${n(cx + Math.cos(angle + 0.04) * end)} ${n(cy + Math.sin(angle + 0.04) * end * 1.08)}`;
  }).join(' ');
}

export function namahage() {
  const red = '#c23a2b';
  const darkRed = '#8e2418';
  return raw(`<svg class="namahage-art" viewBox="0 0 200 220" aria-hidden="true" focusable="false">
    <g class="namahage-art__ruff">
      ${strawRuff('kede-1', 100, 122, 62, 98, 26, '#b8924a')}
      ${strawRuff('kede-2', 100, 120, 58, 86, 22, '#d6b469')}
      <path d="${strawStrands('kede-3', 100, 120, 64, 96, 60)}" stroke="#8a6a2a" stroke-width="1.1" stroke-linecap="round"/>
    </g>
    <path d="M 60 72 C 52 52 46 32 40 10 C 57 24 71 42 79 62 Z" fill="#f1e4c3" stroke="${C.ink}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M 140 72 C 148 52 154 32 160 10 C 143 24 129 42 121 62 Z" fill="#f1e4c3" stroke="${C.ink}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M 52 44 q 8 -3 13 3 M 46 30 q 6 -2 10 2 M 148 44 q -8 -3 -13 3 M 154 30 q -6 -2 -10 2" fill="none" stroke="#b9a479" stroke-width="1.4" stroke-linecap="round"/>
    <g class="namahage-art__face">
      <path d="M 100 52 C 131 52 152 66 157 92 C 161 110 159 128 151 143 C 142 163 124 177 100 177 C 76 177 58 163 49 143 C 41 128 39 110 43 92 C 48 66 69 52 100 52 Z" fill="${red}" stroke="${C.ink}" stroke-width="2.6"/>
      <path d="M 70 62 L 77 44 L 85 57 L 93 40 L 100 55 L 107 40 L 115 57 L 123 44 L 130 62 Q 100 51 70 62 Z" fill="${C.ink}"/>
      <path d="M 80 74 Q 100 67 120 74 M 85 81 Q 100 76 115 81" fill="none" stroke="${darkRed}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M 55 124 q 7 7 4 16 M 145 124 q -7 7 -4 16 M 62 112 q 4 -6 10 -6 M 138 112 q -4 -6 -10 -6" fill="none" stroke="${darkRed}" stroke-width="2" stroke-linecap="round"/>
      <g class="namahage-art__eyes">
        <ellipse cx="77" cy="104" rx="14" ry="12" fill="${C.kinLight}" stroke="${C.ink}" stroke-width="2.6"/>
        <ellipse cx="123" cy="104" rx="14" ry="12" fill="${C.kinLight}" stroke="${C.ink}" stroke-width="2.6"/>
        <circle class="namahage-art__pupil" cx="80" cy="105" r="6" fill="${C.ink}"/>
        <circle class="namahage-art__pupil" cx="120" cy="105" r="6" fill="${C.ink}"/>
        <circle cx="82.2" cy="102.6" r="1.9" fill="#fff"/>
        <circle cx="122.2" cy="102.6" r="1.9" fill="#fff"/>
      </g>
      <path d="M 58 93 C 66 80 83 81 95 97 C 84 91 70 90 58 93 Z" fill="${C.ink}"/>
      <path d="M 142 93 C 134 80 117 81 105 97 C 116 91 130 90 142 93 Z" fill="${C.ink}"/>
      <path d="M 92 110 C 92 118 81 122 83 131 C 85 138 96 137 100 133 C 104 137 115 138 117 131 C 119 122 108 118 108 110 Z" fill="#a92f22" stroke="${C.ink}" stroke-width="2.2"/>
      <ellipse cx="92" cy="131" rx="3.4" ry="2.2" fill="${C.ink}"/>
      <ellipse cx="108" cy="131" rx="3.4" ry="2.2" fill="${C.ink}"/>
      <g class="namahage-art__mouth">
        <path d="M 62 143 C 77 137 123 137 138 143 C 134 164 117 172 100 172 C 83 172 66 164 62 143 Z" fill="#3a0f0b" stroke="${C.ink}" stroke-width="2.6"/>
        <path d="M 86 165 Q 100 155 114 165 Q 100 171 86 165 Z" fill="#d9574b"/>
        <path d="M 66 143.5 C 80 139 120 139 134 143.5 L 132 150 C 118 146.5 82 146.5 68 150 Z" fill="#fffaf0" stroke="${C.ink}" stroke-width="1.2"/>
        <path d="M 78 141.5 V 148 M 89 140.6 V 147 M 100 140.3 V 146.6 M 111 140.6 V 147 M 122 141.5 V 148" stroke="${C.ink}" stroke-width="1"/>
        <path d="M 74 162 L 79 145 L 85 163 Z M 126 162 L 121 145 L 115 163 Z" fill="#fffaf0" stroke="${C.ink}" stroke-width="1.4" stroke-linejoin="round"/>
      </g>
    </g>
  </svg>`);
}

/** Ein kleines Torii-Tor (für den Lese-Fortschritt). */
export function torii(className = '') {
  return raw(`<svg class="torii ${className}" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
    <path d="M 2 8.5 Q 20 4 38 8.5 L 37 12.5 Q 20 8.6 3 12.5 Z" fill="currentColor"/>
    <rect x="6" y="15.5" width="28" height="3" fill="currentColor"/>
    <rect x="18.6" y="11" width="2.8" height="5" fill="currentColor"/>
    <path d="M 9.6 11 H 13.4 L 14 38 H 9 Z M 26.6 11 H 30.4 L 31 38 H 26 Z" fill="currentColor"/>
  </svg>`);
}

/** Ein blasser Fuji mit Schneekappe (Hintergrund der Tokaido-Wanderung). */
export function fujiSilhouette(className = '') {
  return raw(`<svg class="fuji ${className}" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path d="M0 40 L38 6 Q42 2 46 4 L50 7 L54 3 Q58 2 62 6 L100 40 Z" fill="${C.ai500}"/>
    <path d="M30 13.5 L38 6 Q42 2 46 4 L50 7 L54 3 Q58 2 62 6 L70 13.5 L64 12 L58 15 L52 11.5 L46 15 L40 12 Z" fill="${C.foam}"/>
  </svg>`);
}

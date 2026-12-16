// Erzeugt die Bilder, die nicht von Hand gezeichnet werden, aus den SVG-Grafiken der Seite:
//   assets/og.jpg               Vorschau für WhatsApp & Co. (1200 × 630, klein genug für WhatsApp)
//   assets/apple-touch-icon.png Symbol auf dem Home-Bildschirm (180 × 180)
//   Weihnachtskarte.pdf          die Karte aus karte.html, druckfertig auf A4 (nicht im Repository)
//   Weihnachtskarte-A5-Druckerei.pdf/.jpg  dieselbe Karte für eine Druckerei: A5 mit 2 mm Beschnitt
// Start: `npm run images` (braucht den Playwright-Browser, siehe README → Tests).
import { readFile, writeFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const ORIGIN = 'http://bilder.local';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png' };

const page = (body, style) => `<!doctype html>
<html lang="de"><head><meta charset="utf-8">
<link rel="stylesheet" href="/src/styles/main.css">
<style>html, body { margin: 0; overflow: hidden; } ${style}</style>
</head><body>${body}</body></html>`;

const PAGES = {
  '/og.html': page(`
    <main class="og">
      <div class="print og__print" data-art="wave"></div>
      <div class="og__text">
        <span data-art="seal"></span>
        <h1 class="display og__title" data-quiz="title"></h1>
        <p class="og__lead">Wer hat das Buch wirklich gelesen, <span data-quiz="players"></span>?</p>
        <p class="og__sub">Mit Duell und goldener Glückskatze</p>
      </div>
      <div class="og__band"></div>
    </main>
    <script type="module">
      import quiz from '/src/content/quiz.js';
      import { seal, waveHero } from '/src/ui/art.js';
      document.querySelector('[data-art="wave"]').innerHTML = waveHero().value;
      document.querySelector('[data-art="seal"]').innerHTML = seal('日本', 'seal--large').value;
      document.querySelector('[data-quiz="title"]').textContent = quiz.title;
      document.querySelector('[data-quiz="players"]').textContent = quiz.players.map((player) => player.name).join(' oder ');
      await document.fonts.ready;
      document.body.dataset.ready = 'true';
    </script>`, `
    body { width: 1200px; height: 630px; background: var(--washi) var(--paper-texture); }
    .og { position: relative; display: grid; grid-template-columns: 600px 1fr; align-items: center; gap: 44px;
      height: 630px; padding: 36px 48px 72px 52px; box-sizing: border-box; }
    .og__print { grid-area: auto; width: 600px; }
    .og__text { display: grid; justify-items: start; gap: 18px; }
    .og__title { margin: 6px 0 0; font-size: 64px; line-height: 1.05; color: var(--ink); }
    .og__lead { margin: 0; font-family: var(--font-body); font-size: 27px; line-height: 1.3; color: var(--ink-soft); }
    .og__sub { margin: 0; font-family: var(--font-body); font-weight: 700; font-size: 22px; color: var(--shu); }
    .og__band { position: absolute; inset: auto 0 0 0; height: 34px; background: var(--ai-700) var(--seigaiha); border-top: 3px solid var(--ink); }`),
  '/icon.html': page('<img src="/assets/favicon.svg" alt="" width="180" height="180"><script>document.body.dataset.ready = "true"</script>', `
    body { width: 180px; height: 180px; background: #f3ead6; } img { display: block; }`),
};

async function serve(route) {
  const { pathname } = new URL(route.request().url());
  if (PAGES[pathname]) return route.fulfill({ contentType: 'text/html', body: PAGES[pathname] });
  const file = join(ROOT, normalize(decodeURIComponent(pathname)));
  if (!file.startsWith(ROOT)) return route.fulfill({ status: 403 });
  try {
    return route.fulfill({ contentType: TYPES[extname(file)] ?? 'application/octet-stream', body: await readFile(file) });
  } catch {
    return route.fulfill({ status: 404 });
  }
}

const browser = await chromium.launch();
try {
  for (const [path, out, width, height] of [['/og.html', 'assets/og.jpg', 1200, 630], ['/icon.html', 'assets/apple-touch-icon.png', 180, 180]]) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    await context.route(`${ORIGIN}/**`, serve);
    const tab = await context.newPage();
    await tab.goto(`${ORIGIN}${path}`);
    await tab.waitForSelector('body[data-ready="true"]');
    const type = extname(out) === '.jpg' ? 'jpeg' : 'png';
    await writeFile(join(ROOT, out), await tab.screenshot(type === 'jpeg' ? { type, quality: 82 } : { type }));
    console.log(`${out} (${width} × ${height})`);
    await context.close();
  }

  // Die Weihnachtskarte als PDF: A4 mit Schnittmarken, Hintergrund mitgedruckt
  const context = await browser.newContext();
  await context.route(`${ORIGIN}/**`, serve);
  const card = await context.newPage();
  await card.goto(`${ORIGIN}/karte.html`);
  await card.waitForSelector('body[data-ready="true"]');
  await card.pdf({ path: join(ROOT, 'Weihnachtskarte.pdf'), preferCSSPageSize: true, printBackground: true });
  console.log('Weihnachtskarte.pdf (A4, Karte in A5)');
  await context.close();

  // Für eine Druckerei oder einen Fotoservice: A5 mit 2 mm Beschnitt rundum, als PDF und als Bild (300 dpi)
  const mm = 96 / 25.4;
  const shop = await browser.newContext({ viewport: { width: Math.ceil(152 * mm), height: Math.ceil(214 * mm) }, deviceScaleFactor: 300 / 96 });
  await shop.route(`${ORIGIN}/**`, serve);
  const sheet = await shop.newPage();
  await sheet.goto(`${ORIGIN}/karte.html?druckerei`);
  await sheet.waitForSelector('body[data-ready="true"]');
  await writeFile(join(ROOT, 'Weihnachtskarte-A5-Druckerei.jpg'), await sheet.locator('.karte').screenshot({ type: 'jpeg', quality: 92 }));
  await sheet.pdf({ path: join(ROOT, 'Weihnachtskarte-A5-Druckerei.pdf'), width: '152mm', height: '214mm', printBackground: true });
  console.log('Weihnachtskarte-A5-Druckerei.pdf und .jpg (A5 + 2 mm Beschnitt)');
  await shop.close();
} finally {
  await browser.close();
}

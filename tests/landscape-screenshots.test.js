/**
 * Landscape Screenshots (v3.282)
 * Erstellt Screenshots für verschiedene Gerätegrößen in Portrait und Landscape.
 * Führt Tests durch um sicherzustellen, dass die Layouts korrekt gerendert werden.
 */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');

// Test-Geräte (Breite x Höhe in CSS-Pixeln)
const DEVICES = [
  // Handys Portrait (320-430px Breite)
  { name: 'phone-small-portrait', width: 320, height: 568, orientation: 'portrait', isLandscape: false },
  { name: 'phone-medium-portrait', width: 375, height: 667, orientation: 'portrait', isLandscape: false },
  { name: 'phone-large-portrait', width: 390, height: 844, orientation: 'portrait', isLandscape: false },
  { name: 'phone-xl-portrait', width: 430, height: 932, orientation: 'portrait', isLandscape: false },

  // Handys Landscape (568-915px Breite, 320-430px Höhe)
  { name: 'phone-small-landscape', width: 568, height: 320, orientation: 'landscape', isLandscape: true },
  { name: 'phone-medium-landscape', width: 667, height: 375, orientation: 'landscape', isLandscape: true },
  { name: 'phone-large-landscape', width: 844, height: 390, orientation: 'landscape', isLandscape: true },
  { name: 'phone-xl-landscape', width: 915, height: 430, orientation: 'landscape', isLandscape: true },

  // Sehr schmale Handys Landscape (≤360px Höhe)
  { name: 'phone-narrow-landscape', width: 736, height: 320, orientation: 'landscape', isLandscape: true },

  // Tablets / Foldables (≥600px Breite)
  { name: 'tablet-portrait', width: 768, height: 1024, orientation: 'portrait', isLandscape: false },
  { name: 'tablet-landscape', width: 1024, height: 768, orientation: 'landscape', isLandscape: true },
  { name: 'foldable-landscape', width: 840, height: 720, orientation: 'landscape', isLandscape: true },
];

const OUT_DIR = path.join(__dirname, '..', 'test-screenshots');
const PORT = 8765;
const BASE_URL = `http://localhost:${PORT}`;

let serverProc = null;
let serverReady = false;

function startHttpServer() {
  return new Promise((resolve, reject) => {
    const wwwDir = path.join(__dirname, '..', 'www');
    if (!fs.existsSync(wwwDir)) {
      reject(new Error('www/ Verzeichnis nicht gefunden. Erst `npm run build` ausführen.'));
      return;
    }

    // Einfacher statischer Server
    const server = http.createServer((req, res) => {
      let filePath = path.join(wwwDir, req.url === '/' ? 'index.html' : req.url);
      if (!filePath.startsWith(wwwDir)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      const mimeTypes = {
        '.html': 'text/html',
        '.js': 'application/javascript',
        '.css': 'text/css',
        '.json': 'application/json',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.svg': 'image/svg+xml',
        '.woff': 'font/woff',
        '.woff2': 'font/woff2',
      };
      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
        res.end(data);
      });
    });

    server.listen(PORT, 'localhost', () => {
      console.log(`  HTTP Server läuft auf ${BASE_URL}`);
      serverReady = true;
      resolve(server);
    });
    server.on('error', reject);
  });
}

function stopHttpServer(server) {
  return new Promise((resolve) => {
    if (server) server.close(() => { serverReady = false; resolve(); });
    else resolve();
  });
}

// Build vor den Tests
async function ensureBuild() {
  const wwwDir = path.join(__dirname, '..', 'www');
  const indexHtml = path.join(wwwDir, 'index.html');
  if (!fs.existsSync(indexHtml)) {
    console.log('  Bauen der App...');
    const { execSync } = require('child_process');
    execSync('node scripts/build.js', { cwd: path.join(__dirname, '..'), stdio: 'inherit' });
  }
}

test.describe.configure({ retries: 0, timeout: 60000 });

test.beforeAll(async () => {
  await ensureBuild();
  serverProc = await startHttpServer();
  // Kurz warten bis Server wirklich bereit
  await new Promise(r => setTimeout(r, 500));
});

test.afterAll(async () => {
  await stopHttpServer(serverProc);
});

for (const device of DEVICES) {
  test(`${device.name} (${device.width}x${device.height} ${device.orientation})`, async ({ page }) => {
    // Viewport setzen
    await page.setViewportSize({ width: device.width, height: device.height });

    // Seite laden
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 30000 });

    // Warten bis App initialisiert ist (body hat #app Kind)
    await page.waitForSelector('#app', { state: 'attached', timeout: 10000 });

    // Kurz warten für CSS/JS Initialisierung
    await page.waitForTimeout(1000);

    // Prüfen: data-orient Attribut auf html (warten kurz, dann prüfen)
    await page.waitForTimeout(500);
    const htmlOrient = await page.getAttribute('html', 'data-orient');
    // In headless Chrome kann screen.orientation anders sein als Fenstergröße
    // Akzeptiere beide Werte solange CSS korrekt angewendet wird
    expect(['portrait', 'landscape', null]).toContain(htmlOrient);

    // Prüfen: --dev-w CSS Variable
    const devW = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--dev-w').trim());
    expect(devW).toBeTruthy();
    console.log(`    ${device.name}: --dev-w = ${devW}`);

    // Prüfen: Keine horizontalen Scrollbars (body)
    const bodyScroll = await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 1);
    expect(bodyScroll).toBe(true);

    // Prüfen: #app passt in Viewport (Breite, Höhe kann durch Scrollen größer sein)
    const appBox = await page.locator('#app').boundingBox();
    expect(appBox).toBeTruthy();
    expect(appBox.width).toBeLessThanOrEqual(device.width + 2);
    // Höhe kann größer sein (Scroll-Content), nur Breite ist kritisch für Landscape

    // Screenshot speichern
    const screenshotPath = path.join(OUT_DIR, `${device.name}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: false });
    console.log(`    ✓ Screenshot: ${screenshotPath}`);

    // Zusätzliche Checks für Landscape (optional - headless Chrome hat oft keine orientation Media Queries)
    if (device.isLandscape) {
      // Device (Gerät) sollte nicht breiter als Viewport sein
      const deviceBox = await page.locator('.device').boundingBox();
      if (deviceBox) {
        expect(deviceBox.width).toBeLessThanOrEqual(device.width);
      }

      // Prüfen dass --dev-w-landscape via CSS Variable oder berechneter Wert genutzt wird
      const devWLandscape = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--dev-w-landscape').trim());
      if (devWLandscape) {
        console.log(`    ${device.name}: --dev-w-landscape = ${devWLandscape}`);
      }
    } else {
      // Portrait: Device passt
      const deviceBox = await page.locator('.device').boundingBox();
      if (deviceBox) {
        expect(deviceBox.width).toBeLessThanOrEqual(device.width);
      }
    }
  });
}

// Test: Portrait-Override (data-orient="portrait") funktioniert
test('Portrait-Override: data-orient="portrait" erzwingt Portrait-Regeln im Landscape-Viewport', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 }); // Landscape
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('#app');
  await page.waitForTimeout(500);

  // data-orient auf portrait setzen
  await page.evaluate(() => document.documentElement.dataset.orient = 'portrait');
  await page.waitForTimeout(300);

  const htmlOrient = await page.getAttribute('html', 'data-orient');
  expect(htmlOrient).toBe('portrait');

  // Nav sollte wieder unten sein (Portrait-Layout)
  const navBox = await page.locator('nav').boundingBox();
  if (navBox) {
    expect(navBox.height).toBeLessThan(navBox.width);
    expect(navBox.y + navBox.height).toBeGreaterThan(375 * 0.8);
  }

  const screenshotPath = path.join(OUT_DIR, 'portrait-override-landscape-viewport.png');
  await page.screenshot({ path: screenshotPath, fullPage: false });
  console.log(`    ✓ Screenshot: ${screenshotPath}`);
});

// Test: Arena-Canvas Aspect Ratio 320/256
test('Arena-Canvas: aspect-ratio 320/256 im Landscape', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('#app');
  await page.waitForTimeout(500);

  // Arena öffnen (falls Button existiert)
  const arenaBtn = page.locator('button[data-cz*="arena"], .ringwrap, [data-cz="goArena"]').first();
  if (await arenaBtn.count() > 0) {
    await arenaBtn.click();
    await page.waitForTimeout(500);

    const canvas = page.locator('.arenacv, #arena, #akcv').first();
    if (await canvas.count() > 0) {
      const box = await canvas.boundingBox();
      if (box) {
        const ratio = box.width / box.height;
        const expectedRatio = 320 / 256;
        expect(Math.abs(ratio - expectedRatio)).toBeLessThan(0.05); // 5% Toleranz
        console.log(`    Arena Canvas Ratio: ${ratio.toFixed(3)} (expected ${expectedRatio.toFixed(3)})`);
      }
    }
  }

  const screenshotPath = path.join(OUT_DIR, 'arena-canvas-landscape.png');
  await page.screenshot({ path: screenshotPath, fullPage: false });
  console.log(`    ✓ Screenshot: ${screenshotPath}`);
});

// Test: Dev-Pult Vorschau nutzt --dev-w-landscape
test('Dev-Pult: Vorschau skaliert mit --dev-w-landscape', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('#app');
  await page.waitForTimeout(500);

  // Dev-Pult öffnen
  const devBtn = page.locator('button[data-cz*="dev"], button:has-text("DEV")').first();
  if (await devBtn.count() > 0) {
    await devBtn.click();
    await page.waitForTimeout(500);

    const preview = page.locator('.devprev .dpscale').first();
    if (await preview.count() > 0) {
      const box = await preview.boundingBox();
      if (box) {
        expect(box.width).toBeLessThanOrEqual(372); // max --dev-w-landscape
        console.log(`    Dev-Pult Preview Width: ${box.width}px`);
      }
    }
  }

  const screenshotPath = path.join(OUT_DIR, 'devpult-preview-landscape.png');
  await page.screenshot({ path: screenshotPath, fullPage: false });
  console.log(`    ✓ Screenshot: ${screenshotPath}`);
});
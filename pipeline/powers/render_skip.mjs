import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const [w, h, outDir, frames] = [process.argv[2], process.argv[3], process.argv[4], process.argv[5]];
fs.mkdirSync(outDir, { recursive: true });
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, protocolTimeout: 900000,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('console', m => { if (m.text().includes('CONTEXT_LOST')) { console.log('context lost: this worker stops, the loop in epNfull.sh starts a new one'); browser.close().catch(() => {}); process.exit(3); } if (['error', 'warn'].includes(m.type())) console.log('[page]', m.text().slice(0, 300)); });
page.on('pageerror', e => { console.log('[pageerror]', e.message, (e.stack||'').slice(0,400)); process.exit(1); });
await page.setViewport({ width: +w, height: +h });
await page.goto(`http://localhost:8123/${process.env.PAGE||'index.html'}?w=${w}&h=${h}`, { waitUntil: 'load', timeout: 600000 });
await page.waitForFunction('window.READY === true', { timeout: 600000 });
let list = frames === 'all' ? [...Array(await page.evaluate('window.NF')).keys()] : frames.split(',').map(Number);
for (const f of list) {
  if (process.env.SKIP && fs.existsSync(`${outDir}/f_${String(f).padStart(4, "0")}.jpg`)) continue;
  const t0 = Date.now();
  const url = await page.evaluate((f) => window.renderFrame(f), f);
  const jpg = Buffer.from(url.split(',')[1], 'base64'); if (process.env.MINKB && jpg.length < 1024 * process.env.MINKB) { console.log('empty frame', f, ': worker stops'); await browser.close(); process.exit(3); }
  fs.writeFileSync(`${outDir}/f_${String(f).padStart(4, '0')}.jpg`, jpg);
  if (f % 10 === 0 || frames !== 'all') console.log('frame', f, ((Date.now() - t0) / 1000).toFixed(2) + 's');
}
await browser.close();

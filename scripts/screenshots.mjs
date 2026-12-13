// Usage: node scripts/screenshots.mjs <prefix> [--url http://localhost:4173] [--mobile] [--only intro,code] [--extra "?debug"]
// Starts `vite preview` unless --url is given, then saves docs/screenshots/<prefix>-<stop>.png
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdirSync, existsSync } from 'node:fs';

const args = process.argv.slice(2);
const prefix = args[0] ?? 'shot';
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const mobile = args.includes('--mobile');
const only = opt('--only')?.split(',');
const extra = opt('--extra') ?? '';
const outDir = opt('--out') ?? 'docs/screenshots';
const stops = ['intro','code','guitar','ankara','sky','lincoln','camera','munster','surf','now','future'];
const positions = (opt('--positions') ?? '').split(',').filter(Boolean).map(Number);

let url = opt('--url');
let server;
if (!url) {
  server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', '4173', '--strictPort'], { stdio: 'pipe' });
  url = 'http://localhost:4173/';
  await new Promise((res) => {
    server.stdout.on('data', (d) => { if (String(d).includes('4173')) res(); });
    setTimeout(res, 5000);
  });
}

const chromePaths = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
];
const executablePath = chromePaths.find((p) => existsSync(p));
const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--enable-unsafe-swiftshader'],
});
const ctx = await browser.newContext(
  mobile
    ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
    : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
);
const page = await ctx.newPage();
const logs = [];
page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) logs.push(`[${m.type()}] ${m.text()}`); });
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`));
await page.goto(url + extra, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.__kk && (window.__kk.ready ?? true), null, { timeout: 120000 });
await page.waitForTimeout(1500);
mkdirSync(outDir, { recursive: true });

const targets = positions.length
  ? positions.map((p) => [String(p).replace('.', '_'), p])
  : stops.map((s, i) => [s, i]).filter(([s]) => !only || only.includes(s));
const dawn = opt('--dawn');
for (const [name, p] of targets) {
  await page.evaluate((p) => window.__kk.jump(p), p);
  if (dawn !== undefined) await page.evaluate((d) => (window.__kk.lighting.dawnOverride = d), Number(dawn));
  await page.waitForTimeout(2400);
  const file = `${outDir}/${prefix}-${name}${mobile ? '-mobile' : ''}.png`;
  await page.screenshot({ path: file });
  console.log('saved', file);
}
const gl = await page.evaluate(() => {
  const c = document.createElement('canvas').getContext('webgl2');
  const ext = c && c.getExtension('WEBGL_debug_renderer_info');
  return ext ? c.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown';
});
console.log('GPU:', gl);
if (logs.length) console.log('Console:\n' + logs.slice(0, 30).join('\n'));
await browser.close();
server?.kill();
process.exit(0);

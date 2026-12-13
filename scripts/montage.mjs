// Dev helper: node scripts/montage.mjs <out.png> <img...>  → contact sheet (3 columns)
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
const [out, ...files] = process.argv.slice(2);
const cols = files.length > 4 ? 3 : 2;
const w = 640;
const html = `<body style="margin:0;background:#333;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:4px;font:12px sans-serif;color:#ff0">${files
  .map((f) => `<div><div>${f.split('/').pop()}</div><img style="width:${w}px;display:block" src="data:image/png;base64,${readFileSync(f).toString('base64')}"></div>`)
  .join('')}</body>`;
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const p = await b.newPage({ viewport: { width: cols * (w + 4), height: 400 } });
await p.setContent(html);
await p.screenshot({ path: out, fullPage: true });
await b.close();

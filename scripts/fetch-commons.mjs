// Wikimedia Commons helper — public domain / CC0 photos only.
//   node scripts/fetch-commons.mjs search "<query>" [limit]
//   node scripts/fetch-commons.mjs get "<File:Title.jpg>" <out.jpg> [width=1600]
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';
const API = 'https://commons.wikimedia.org/w/api.php';
const UA = { 'User-Agent': 'personal-site-build/1.0 (placeholder photo fetch)' };
const OK = (lic) => /^(cc0|public domain|pd)/i.test(lic ?? '');
const [cmd, a, b, c] = process.argv.slice(2);

async function info(titles, width = 1600) {
  const u = `${API}?action=query&format=json&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=${width}&titles=${encodeURIComponent(titles)}`;
  const j = await (await fetch(u, { headers: UA })).json();
  return Object.values(j.query?.pages ?? {});
}
const strip = (s) => (s ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

if (cmd === 'search') {
  const pages = [];
  for (let off = 0; off < Number(b ?? 50); off += 50) {
    const u = `${API}?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=50&gsroffset=${off}&gsrsearch=${encodeURIComponent(a + ' filetype:bitmap')}&prop=imageinfo&iiprop=size|extmetadata|url&iiurlwidth=400`;
    const j = await (await fetch(u, { headers: UA })).json();
    pages.push(...Object.values(j.query?.pages ?? {}));
  }
  for (const p of pages) {
    const ii = p.imageinfo?.[0]; if (!ii) continue;
    const lic = ii.extmetadata?.LicenseShortName?.value;
    if (!OK(lic)) continue;
    console.log(`${p.title} | ${lic} | ${ii.width}x${ii.height} | ${ii.thumburl}`);
  }
} else if (cmd === 'get') {
  const [p] = await info(a, Number(c ?? 1600));
  const ii = p?.imageinfo?.[0];
  if (!ii) throw new Error('not found');
  const m = ii.extmetadata;
  const lic = m?.LicenseShortName?.value;
  if (!OK(lic)) throw new Error('license not allowed: ' + lic);
  mkdirSync(dirname(b), { recursive: true });
  writeFileSync(b, Buffer.from(await (await fetch(ii.thumburl, { headers: UA })).arrayBuffer()));
  const meta = { file: b, title: a, source: ii.descriptionurl, author: strip(m?.Artist?.value), license: lic, width: ii.thumbwidth, height: ii.thumbheight };
  const log = 'assets-src/photos.json';
  const all = existsSync(log) ? JSON.parse(readFileSync(log, 'utf8')) : {};
  all[b] = meta;
  mkdirSync('assets-src', { recursive: true });
  writeFileSync(log, JSON.stringify(all, null, 1));
  console.log('ok', JSON.stringify(meta));
}

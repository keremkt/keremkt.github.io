// Openverse helper — CC0 / public-domain-mark images only.
//   node scripts/openverse.mjs search "<query>" <thumb-dir> [n=12]
//   node scripts/openverse.mjs get <id> <out.jpg> [maxWidth=1600]
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { execFileSync } from 'node:child_process';
const H = { 'User-Agent': 'personal-site-build/1.0' };
const [cmd, a, b, c] = process.argv.slice(2);
if (cmd === 'search') {
  const src = process.env.SRC ? `&source=${process.env.SRC}` : "";
  const u = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(a)}&license=cc0,pdm&page_size=${c ?? 12}&mature=false${src}`;
  const j = await (await fetch(u, { headers: H })).json();
  mkdirSync(b, { recursive: true });
  for (const r of j.results ?? []) {
    console.log(`${r.id} | ${r.license} | ${r.width}x${r.height} | ${r.source} | ${r.title?.slice(0, 70)}`);
    try {
      const t = await fetch(r.thumbnail, { headers: H });
      if (t.ok) writeFileSync(join(b, `${r.id}.jpg`), Buffer.from(await t.arrayBuffer()));
    } catch {}
  }
} else if (cmd === 'get') {
  const r = await (await fetch(`https://api.openverse.org/v1/images/${a}/`, { headers: H })).json();
  if (!['cc0', 'pdm'].includes(r.license)) throw new Error('license ' + r.license);
  const res = await fetch(r.url, { headers: H });
  if (!res.ok) throw new Error('download failed ' + res.status);
  mkdirSync(dirname(b), { recursive: true });
  const tmp = b + '.orig';
  writeFileSync(tmp, Buffer.from(await res.arrayBuffer()));
  const w = Number(c ?? 1600);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', tmp, '-vf', `scale='min(${w},iw)':-2`, '-q:v', '4', b]);
  execFileSync(process.platform === 'win32' ? 'cmd' : 'rm', process.platform === 'win32' ? ['/c', 'del', tmp.replace(/\//g, '\\')] : [tmp]);
  const meta = { file: b, id: a, title: r.title, source: r.foreign_landing_url, author: r.creator ?? 'unknown', license: r.license === 'cc0' ? 'CC0 1.0' : 'Public Domain Mark', provider: r.source };
  const log = 'assets-src/photos.json';
  const all = existsSync(log) ? JSON.parse(readFileSync(log, 'utf8')) : {};
  all[b] = meta;
  writeFileSync(log, JSON.stringify(all, null, 1));
  console.log('ok', JSON.stringify(meta));
}

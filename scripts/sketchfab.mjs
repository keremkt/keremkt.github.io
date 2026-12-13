// Sketchfab helper (CC0 / CC-BY only).
//   node scripts/sketchfab.mjs search "<query>" [count]
//   node scripts/sketchfab.mjs thumbs <out-dir> <uid...>
//   node scripts/sketchfab.mjs info <uid>
//   node scripts/sketchfab.mjs download <uid> <folder-name>
// The API token is read from the SKETCHFAB_API_TOKEN environment variable and
// is never printed or written anywhere.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const API = 'https://api.sketchfab.com/v3';
const ALLOWED = new Set(['cc0', 'by']);
const [cmd, ...rest] = process.argv.slice(2);

async function json(url, auth = false) {
  const headers = {};
  if (auth) {
    const tok = process.env.SKETCHFAB_API_TOKEN;
    if (!tok) throw new Error('SKETCHFAB_API_TOKEN is not set');
    headers.Authorization = `Token ${tok}`;
  }
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error(`HTTP ${r.status} for ${url.replace(/\?.*/, '')}`);
  return r.json();
}

function bestThumb(m, w = 400) {
  const imgs = m.thumbnails?.images ?? [];
  return imgs.filter((i) => i.width >= w).sort((a, b) => a.width - b.width)[0]?.url ?? imgs[0]?.url;
}

if (cmd === 'search') {
  const [q, count = '24'] = rest;
  const results = [];
  for (const lic of ['cc0', 'by']) {
    const url = `${API}/search?type=models&downloadable=true&license=${lic}&count=${count}&q=${encodeURIComponent(q)}`;
    const j = await json(url);
    results.push(...j.results);
  }
  for (const m of results) {
    console.log([m.uid, m.license?.label ?? m.license, m.faceCount, `"${m.name}"`, m.user?.username].join(' | '));
  }
} else if (cmd === 'thumbs') {
  const [out, ...uids] = rest;
  mkdirSync(out, { recursive: true });
  for (const uid of uids) {
    const m = await json(`${API}/models/${uid}`);
    const u = bestThumb(m);
    if (u) writeFileSync(join(out, `${uid}.jpg`), Buffer.from(await (await fetch(u)).arrayBuffer()));
  }
  console.log('ok');
} else if (cmd === 'info') {
  const m = await json(`${API}/models/${rest[0]}`);
  console.log(JSON.stringify({ name: m.name, uid: m.uid, url: m.viewerUrl, author: m.user?.displayName, username: m.user?.username, profile: m.user?.profileUrl, license: m.license, faces: m.faceCount, vertices: m.vertexCount }, null, 1));
} else if (cmd === 'download') {
  const [uid, name] = rest;
  const m = await json(`${API}/models/${uid}`);
  const lic = m.license?.slug;
  if (!ALLOWED.has(lic)) throw new Error(`license ${lic} not allowed`);
  const d = await json(`${API}/models/${uid}/download`, true);
  const out = join('assets-src/models', name);
  mkdirSync(out, { recursive: true });
  const pick = d.glb ?? d.gltf;
  const ext = d.glb ? 'glb' : 'zip';
  const buf = Buffer.from(await (await fetch(pick.url)).arrayBuffer());
  writeFileSync(join(out, `source.${ext}`), buf);
  writeFileSync(join(out, 'meta.json'), JSON.stringify({ name: m.name, uid, url: m.viewerUrl, author: m.user?.displayName, username: m.user?.username, license: m.license?.label, licenseSlug: lic }, null, 1));
  console.log('ok', out, ext, buf.length);
} else {
  console.log('unknown command');
}

// Download a Poly Haven model (glTF + textures) into assets-src/models/<id>/
// Usage: node scripts/fetch-polyhaven-model.mjs <id> [res=1k]
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
const [id, res = '1k'] = process.argv.slice(2);
const files = await (await fetch(`https://api.polyhaven.com/files/${id}`)).json();
const g = files.gltf?.[res]?.gltf;
if (!g) { console.error('no gltf at', res, Object.keys(files.gltf ?? {})); process.exit(1); }
const out = join('assets-src/models', id);
const save = async (url, rel) => {
  const p = join(out, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, Buffer.from(await (await fetch(url)).arrayBuffer()));
};
await save(g.url, `${id}.gltf`);
for (const [rel, f] of Object.entries(g.include ?? {})) await save(f.url, rel);
console.log('ok', out);

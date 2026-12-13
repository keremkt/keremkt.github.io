// Renders the vintage Europe map texture from Natural Earth (public domain)
// into public/textures/europe-map.jpg and writes pin positions to
// src/objects/map-data.ts. Run: node scripts/render-map.mjs
import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync } from 'node:fs';

const W = 2048, H = 1489;
const LON0 = -14, LON1 = 41.5, LAT0 = 34, LAT1 = 60.5;
const merc = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const proj = (lon, lat) => [((lon - LON0) / (LON1 - LON0)) * W, ((merc(LAT1) - merc(lat)) / (merc(LAT1) - merc(LAT0))) * H];

const CITIES = [
  { id: 'munster', name: 'Münster', lon: 7.63, lat: 51.96 },
  { id: 'paris', name: 'Paris', lon: 2.35, lat: 48.86 },
  { id: 'dubrovnik', name: 'Dubrovnik', lon: 18.09, lat: 42.65 },
  { id: 'bari', name: 'Bari', lon: 16.87, lat: 41.12 },
  { id: 'rome', name: 'Roma', lon: 12.5, lat: 41.9 },
  { id: 'naples', name: 'Napoli', lon: 14.27, lat: 40.85 },
  { id: 'barcelona', name: 'Barcelona', lon: 2.17, lat: 41.39 },
  { id: 'san-vicente', name: 'San Vicente', lon: -4.4, lat: 43.38 },
];
const HOME = { id: 'ankara', name: 'Ankara', lon: 32.85, lat: 39.93 };
const OTHER = [
  ['London', -0.13, 51.5], ['Berlin', 13.4, 52.52], ['Madrid', -3.7, 40.42], ['Wien', 16.37, 48.21], ['İstanbul', 28.97, 41.01],
  ['Amsterdam', 4.9, 52.37], ['Praha', 14.42, 50.08], ['Lisboa', -9.14, 38.72], ['Athína', 23.73, 37.98], ['Warszawa', 21.0, 52.23], ['Bucureşti', 26.1, 44.43], ['Kyiv', 30.52, 50.45],
];

const land = JSON.parse(readFileSync('assets-src/geo/land.json', 'utf8'));
const borders = JSON.parse(readFileSync('assets-src/geo/borders.json', 'utf8'));
const ringsOf = (g) => (g.type === 'Polygon' ? g.coordinates : g.type === 'MultiPolygon' ? g.coordinates.flat() : []);
const linesOf = (g) => (g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : []);
const inView = (r) => r.some(([lo, la]) => lo > LON0 - 15 && lo < LON1 + 15 && la > LAT0 - 15 && la < LAT1 + 15);
const landRings = land.features.flatMap((f) => ringsOf(f.geometry)).filter(inView).map((r) => r.map(([a, b]) => proj(a, b)));
const borderLines = borders.features.flatMap((f) => linesOf(f.geometry)).filter(inView).map((r) => r.map(([a, b]) => proj(a, b)));
const cities = CITIES.map((c) => ({ ...c, p: proj(c.lon, c.lat) }));
const home = { ...HOME, p: proj(HOME.lon, HOME.lat) };
const other = OTHER.map(([n, lo, la]) => ({ name: n, p: proj(lo, la) }));
const caveat = readFileSync('node_modules/@fontsource/caveat/files/caveat-latin-700-normal.woff2').toString('base64');

const html = `<html><head><style>
@font-face{font-family:Hand;font-weight:700;src:url(data:font/woff2;base64,${caveat}) format('woff2')}
body{margin:0}</style></head><body><canvas id=c width=${W} height=${H}></canvas><script>
const land=${JSON.stringify(landRings)}, borders=${JSON.stringify(borderLines)}, cities=${JSON.stringify(cities)}, home=${JSON.stringify(home)}, other=${JSON.stringify(other)};
const W=${W},H=${H};
function rnd(s){return ()=>{s=(s*16807)%2147483647;return s/2147483647}}
async function draw(){
await document.fonts.load('700 46px Hand'); await document.fonts.ready;
const c=document.getElementById('c').getContext('2d');
// sea
const g=c.createLinearGradient(0,0,W,H); g.addColorStop(0,'#b9c9c4'); g.addColorStop(1,'#a9bdb9');
c.fillStyle=g; c.fillRect(0,0,W,H);
// sea hatching near coasts: draw land with thick soft blue stroke first
c.lineJoin='round';
for(let k=0;k<3;k++){ c.strokeStyle='rgba(90,120,125,'+(0.08-k*0.02)+')'; c.lineWidth=18+k*16;
 for(const r of land){c.beginPath();r.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.stroke();}}
// land
c.fillStyle='#efe3c6';
for(const r of land){c.beginPath();r.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
c.strokeStyle='#6f6a5c'; c.lineWidth=1.6;
for(const r of land){c.beginPath();r.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.stroke();}
// borders
c.setLineDash([7,5]); c.strokeStyle='rgba(150,95,80,0.75)'; c.lineWidth=1.4;
for(const r of borders){c.beginPath();r.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
c.setLineDash([]);
// graticule
c.strokeStyle='rgba(60,70,80,0.13)'; c.lineWidth=1;
for(let lo=-10;lo<=40;lo+=10){const x=(lo-(${LON0}))/(${LON1 - LON0})*W;c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke();}
const merc=(lat)=>Math.log(Math.tan(Math.PI/4+lat*Math.PI/360));
for(let la=35;la<=60;la+=5){const y=(merc(${LAT1})-merc(la))/(merc(${LAT1})-merc(${LAT0}))*H;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();}
// other city dots + labels
c.font='italic 24px Georgia, serif'; c.fillStyle='#4a4438';
for(const o of other){const [x,y]=o.p;c.beginPath();c.arc(x,y,4,0,7);c.fill();c.fillText(o.name,x+9,y-6);}
// visited cities labels (pins are 3D)
c.font='bold 30px Georgia, serif'; c.fillStyle='#2e2a22';
const OFF={naples:[-150,40],bari:[16,-12],rome:[-96,-14],dubrovnik:[14,30]};
for(const o of [...cities,home]){const [x,y]=o.p;const [ox,oy]=OFF[o.id]||[12,30];c.beginPath();c.arc(x,y,6,0,7);c.fill();c.fillText(o.name,x+ox,y+oy);}
// sea labels
c.font='italic 34px Georgia, serif'; c.fillStyle='rgba(50,80,90,0.55)';
const lab=(t,lo,la,rot=0)=>{const x=(lo-(${LON0}))/(${LON1 - LON0})*W, y=(merc(${LAT1})-merc(la))/(merc(${LAT1})-merc(${LAT0}))*H;c.save();c.translate(x,y);c.rotate(rot);c.fillText(t,0,0);c.restore();};
lab('MARE MEDITERRANEUM',4,37.2); lab('OCEANUS ATLANTICUS',-13,46.5,-1.2); lab('KARADENİZ',31,43.6); lab('MARE GERMANICUM',1.5,56);
// title cartouche
c.fillStyle='rgba(239,227,198,0.92)'; c.strokeStyle='#3d372c'; c.lineWidth=3;
c.fillRect(W-560,H-210,520,170); c.strokeRect(W-560,H-210,520,170); c.strokeRect(W-552,H-202,504,154);
c.fillStyle='#2e2a22'; c.font='bold 64px Georgia, serif'; c.fillText('EUROPA',W-460,H-118);
c.font='italic 26px Georgia, serif'; c.fillText('Charta itineraria · MMXXVI',W-470,H-72);
// handwritten note
c.font='700 46px Hand'; c.fillStyle='rgba(30,40,120,0.85)'; c.save(); c.translate(70,140); c.rotate(-0.05); c.fillText('Erasmus 2026 ✈',0,0); c.restore();
// paper aging: noise, stains, vignette
const r=rnd(7);
const img=c.getImageData(0,0,W,H), d=img.data;
for(let i=0;i<d.length;i+=4){const n=(r()-0.5)*14; d[i]+=n; d[i+1]+=n; d[i+2]+=n*0.8;}
c.putImageData(img,0,0);
for(let k=0;k<14;k++){const x=r()*W,y=r()*H,rad=60+r()*220;const gg=c.createRadialGradient(x,y,0,x,y,rad);gg.addColorStop(0,'rgba(140,100,40,0.07)');gg.addColorStop(1,'rgba(140,100,40,0)');c.fillStyle=gg;c.fillRect(x-rad,y-rad,rad*2,rad*2);}
const v=c.createRadialGradient(W/2,H/2,H*0.4,W/2,H/2,W*0.75); v.addColorStop(0,'rgba(80,55,20,0)'); v.addColorStop(1,'rgba(80,55,20,0.28)'); c.fillStyle=v; c.fillRect(0,0,W,H);
// fold lines
c.strokeStyle='rgba(255,255,255,0.18)'; c.lineWidth=3; c.beginPath(); c.moveTo(W/2,0); c.lineTo(W/2,H); c.moveTo(0,H/2); c.lineTo(W,H/2); c.stroke();
c.strokeStyle='rgba(60,40,10,0.12)'; c.lineWidth=2; c.beginPath(); c.moveTo(W/2+3,0); c.lineTo(W/2+3,H); c.moveTo(0,H/2+3); c.lineTo(W,H/2+3); c.stroke();
window.done=true;}
draw();
</script></body></html>`;
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const p = await b.newPage({ viewport: { width: W, height: H } });
await p.setContent(html);
await p.waitForFunction(() => window.done);
await p.locator('#c').screenshot({ path: 'tmp/europe-map.png' });
await b.close();
const norm = (o) => ({ id: o.id, name: o.name, u: +(o.p[0] / W).toFixed(4), v: +(o.p[1] / H).toFixed(4) });
writeFileSync('src/objects/map-data.ts', `// Generated by scripts/render-map.mjs — pin positions on europe-map.jpg (u, v from top-left).
export interface MapCity { id: string; name: string; u: number; v: number }
/** Route order: Münster → … → San Vicente. */
export const MAP_CITIES: MapCity[] = ${JSON.stringify(cities.map(norm), null, 2)};
export const MAP_HOME: MapCity = ${JSON.stringify(norm(home))};
`);
console.log('ok');

import * as THREE from 'three';
import { HALF_W, ROOM } from './layout';

/**
 * The view out of the window: a big curved backdrop with a procedural sky
 * (night → blue hour → golden sunrise), stars, a distant city silhouette
 * with lit windows, and a rising sun. Unlit, so it reads as "outside".
 */
export interface Sky {
  mesh: THREE.Mesh;
  uniforms: { uDawn: { value: number }; uTime: { value: number } };
}

const vert = /* glsl */ `
varying vec2 vUv;
varying vec3 vDir;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vDir = normalize(wp.xyz - vec3(${(-HALF_W).toFixed(2)}, ${(ROOM.window.sill + ROOM.window.height / 2).toFixed(2)}, ${ROOM.window.centerZ.toFixed(2)}));
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const frag = /* glsl */ `
uniform float uDawn;
uniform float uTime;
varying vec2 vUv;
varying vec3 vDir;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

void main() {
  // Elevation (y) and azimuth (around the window normal, which is -x).
  float el = vDir.y;
  float az = atan(vDir.z, -vDir.x);

  float d = uDawn;
  float night = 1.0 - smoothstep(0.0, 0.45, d);
  float blue = smoothstep(0.0, 0.4, d) * (1.0 - smoothstep(0.55, 0.85, d));
  float gold = smoothstep(0.45, 0.9, d);

  // Sky gradient per phase (linear colour).
  vec3 nightTop = vec3(0.004, 0.007, 0.02), nightHor = vec3(0.03, 0.035, 0.06);
  vec3 blueTop = vec3(0.03, 0.07, 0.2), blueHor = vec3(0.35, 0.33, 0.45);
  vec3 goldTop = vec3(0.22, 0.38, 0.72), goldHor = vec3(1.25, 0.58, 0.24);
  float h = smoothstep(-0.03, 0.22, el);
  vec3 col = mix(nightHor, nightTop, h) * night;
  col += mix(blueHor, blueTop, h) * blue;
  col += mix(goldHor, goldTop, pow(h, 0.7)) * gold;

  // City light glow near the horizon at night.
  col += vec3(0.12, 0.07, 0.03) * exp(-max(el, 0.0) * 14.0) * night;

  // Stars.
  vec2 sp = vec2(az * 60.0, el * 60.0);
  float st = step(0.985, hash(floor(sp))) * smoothstep(0.05, 0.3, el);
  st *= 0.5 + 0.5 * sin(uTime * 2.0 + hash(floor(sp)) * 40.0);
  col += vec3(st) * 0.6 * night;

  // Sun: rises above the skyline, slightly to the right.
  float sunEl = mix(-0.1, 0.075, smoothstep(0.45, 1.0, d));
  vec2 sunPos = vec2(-0.06, sunEl);
  float sd = length(vec2(az, el) - sunPos);
  col += vec3(5.0, 3.2, 1.6) * smoothstep(0.035, 0.028, sd) * gold;
  col += vec3(1.4, 0.7, 0.3) * exp(-sd * 9.0) * gold;
  col += vec3(0.5, 0.3, 0.15) * exp(-sd * 3.0) * gold;

  // Skyline: two layers of blocky buildings.
  float x1 = az * 14.0;
  float b1 = -0.015 + 0.035 * hash(vec2(floor(x1), 1.0)) + 0.02 * step(0.85, hash(vec2(floor(x1), 7.0)));
  float x2 = az * 22.0 + 3.0;
  float b2 = -0.05 + 0.04 * hash(vec2(floor(x2), 3.0));
  vec3 farCol = mix(vec3(0.012, 0.014, 0.025), mix(vec3(0.07, 0.075, 0.11), vec3(0.16, 0.12, 0.12), gold), 1.0 - night);
  vec3 nearCol = farCol * 0.45;
  if (el < b1) {
    col = farCol;
    // lit windows
    vec2 wc = vec2(x1 * 6.0, el * 180.0);
    float lit = step(0.86, hash(floor(wc))) * step(0.35, fract(wc.x)) * step(0.4, fract(wc.y));
    col += vec3(1.0, 0.62, 0.28) * lit * (0.25 + 0.4 * hash(floor(wc) + 5.0)) * (night + 0.3 * blue);
  }
  if (el < b2) {
    col = nearCol;
    vec2 wc = vec2(x2 * 5.0, el * 150.0);
    float lit = step(0.88, hash(floor(wc) + 11.0)) * step(0.35, fract(wc.x)) * step(0.45, fract(wc.y));
    col += vec3(1.0, 0.66, 0.32) * lit * (0.3 + 0.45 * hash(floor(wc) + 9.0)) * (night + 0.2 * blue);
  }
  // Faint haze for depth.
  col = mix(col, mix(vec3(0.05, 0.05, 0.08), vec3(1.0, 0.7, 0.45), gold), 0.08 * exp(-abs(el) * 10.0));

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export function createSky(): Sky {
  const uniforms = { uDawn: { value: 0 }, uTime: { value: 0 } };
  // Half-cylinder outside the west wall.
  const geo = new THREE.CylinderGeometry(14, 14, 24, 48, 1, true, Math.PI, Math.PI);
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: vert,
    fragmentShader: frag,
    side: THREE.BackSide,
    depthWrite: false,
    toneMapped: true,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(-HALF_W, 2, ROOM.window.centerZ);
  mesh.name = 'sky';
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}

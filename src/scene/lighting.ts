import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ROOM, HALF_W, HALF_D, STOPS } from './layout';
import { loadHDR } from './assets';
import { IS_SMALL, IS_TOUCH } from './renderer';

/**
 * The light story, driven by one `dawn` value (0–1):
 *   0.0  night: warm desk lamp + dim warm track spots on the memories,
 *        cold street light through the window.
 *   ~0.4 blue hour in the window.
 *   ~0.75 golden sunrise.
 *   1.0  the sun pours through the window across the room.
 */
export interface LightingParams {
  exposure: number;
  envNight: number;
  envDay: number;
  lamp: number;
  lampFill: number;
  track: number;
  street: number;
  windowNight: number;
  windowDawn: number;
  sun: number;
}

export const PARAMS: LightingParams = {
  exposure: 1.0,
  envNight: 0.02,
  envDay: 0.22,
  lamp: 38,
  lampFill: 1.6,
  track: 5.5,
  street: 6,
  windowNight: 0.6,
  windowDawn: 7,
  sun: 7,
};

export interface Lighting {
  group: THREE.Group;
  setDawn(d: number): void;
  setLampOn(on: boolean): void;
  ceilingParts: THREE.Object3D[];
  lampOn: boolean;
  /** Called once the furniture is loaded and the bulb position is known. */
  attachLamp(bulb: THREE.Vector3, dir: THREE.Vector3, bulbMat: THREE.MeshStandardMaterial | null): void;
  loadEnvironment(renderer: THREE.WebGLRenderer, scene: THREE.Scene): Promise<void>;
  update(): void;
  dawn: number;
  /** Debug override: when >= 0 it replaces the scroll-driven value. */
  dawnOverride: number;
  sun: THREE.DirectionalLight;
}

const LAMP_COLOR = new THREE.Color(0xffd9a6);
const TRACK_COLOR = new THREE.Color(0xffd2a0);
const STREET_COLOR = new THREE.Color(0x9fb4d8);
const NIGHT_WINDOW = new THREE.Color(0x5a6f9a);
const BLUE_WINDOW = new THREE.Color(0x8fa6d6);
const GOLD_WINDOW = new THREE.Color(0xffc48a);
const SUN_LOW = new THREE.Color(0xff9a4d);
const SUN_HIGH = new THREE.Color(0xffd6a0);

export function createLighting(): Lighting {
  RectAreaLightUniformsLib.init();
  const group = new THREE.Group();
  group.name = 'lighting';
  const lowEnd = IS_TOUCH || IS_SMALL;
  const win = ROOM.window;
  const winCentre = new THREE.Vector3(-HALF_W, win.sill + win.height / 2, win.centerZ);

  // ── Desk lamp (spot + small fill inside the shade) ──
  const lamp = new THREE.SpotLight(LAMP_COLOR, PARAMS.lamp, 0, 1.05, 0.85, 2);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(lowEnd ? 512 : 1024, lowEnd ? 512 : 1024);
  lamp.shadow.bias = -0.0004;
  lamp.shadow.normalBias = 0.02;
  lamp.shadow.radius = 4;
  lamp.shadow.camera.near = 0.05;
  lamp.shadow.camera.far = 8;
  group.add(lamp, lamp.target);

  const lampFill = new THREE.PointLight(LAMP_COLOR, PARAMS.lampFill, 0, 2);
  group.add(lampFill);

  // ── Ceiling track spots aimed at each memory ──────
  const trackLights: THREE.SpotLight[] = [];
  /** Ceiling-mounted meshes, hidden with the ceiling in the view from above. */
  const ceilingParts: THREE.Object3D[] = [];
  const railGeos: THREE.BufferGeometry[] = [];
  const headGeos: THREE.BufferGeometry[] = [];
  const ceilY = ROOM.height;
  const OFF = 1.05; // distance of the track from the wall
  const trackStops = STOPS.filter((s) => s.wall === 1 || s.wall === 2 || s.wall === 3);
  for (const s of trackStops) {
    const f = new THREE.Vector3(...s.focus);
    const p = f.clone();
    if (s.wall === 1) p.z = -HALF_D + OFF;
    if (s.wall === 2) p.x = HALF_W - OFF;
    if (s.wall === 3) p.z = HALF_D - OFF;
    p.y = ceilY - 0.12;
    {
      // the Bartın pool is wider: photo, jar, gramophone and records
      const sl = new THREE.SpotLight(TRACK_COLOR, PARAMS.track, 0, s.id === 'intro' ? 0.5 : 0.4, 0.75, 2);
      sl.position.copy(p);
      sl.target.position.copy(f).add(new THREE.Vector3(0, s.id === 'sky' ? 0.2 : -0.05, 0));
      group.add(sl, sl.target);
      trackLights.push(sl);
    }
    // Fixture: a short cylinder head on a stem, pointing at the focus.
    const head = new THREE.CylinderGeometry(0.032, 0.036, 0.13, 16, 1, true);
    const cap = new THREE.CylinderGeometry(0.032, 0.032, 0.004, 16).translate(0, 0.065, 0);
    const hg = mergeGeometries([head.toNonIndexed(), cap.toNonIndexed()]);
    const dir = f.clone().sub(p).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
    hg.applyQuaternion(q);
    hg.translate(p.x, p.y, p.z);
    headGeos.push(hg);
    const stem = new THREE.CylinderGeometry(0.006, 0.006, 0.08, 8).translate(p.x, ceilY - 0.06, p.z);
    headGeos.push(stem.toNonIndexed());
  }
  // Rails: one per wall, running along it.
  const railH = 0.022, railW = 0.035;
  railGeos.push(new THREE.BoxGeometry(ROOM.width - 1.6, railH, railW).translate(0.2, ceilY - railH / 2, -HALF_D + OFF));
  railGeos.push(new THREE.BoxGeometry(railW, railH, ROOM.depth - 1.6).translate(HALF_W - OFF, ceilY - railH / 2, 0));
  railGeos.push(new THREE.BoxGeometry(ROOM.width - 2.6, railH, railW).translate(0.7, ceilY - railH / 2, HALF_D - OFF));
  const black = new THREE.MeshStandardMaterial({ color: 0x141312, roughness: 0.5, metalness: 0.6, side: THREE.DoubleSide });
  const fixtures = new THREE.Mesh(mergeGeometries([...railGeos.map((g) => g.toNonIndexed()), ...headGeos]), black);
  fixtures.castShadow = false;
  group.add(fixtures);
  ceilingParts.push(fixtures);
  // Small glowing lens at the end of each head.
  const lensMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: TRACK_COLOR, emissiveIntensity: 2.5 });
  for (const sl of trackLights.length ? trackLights : []) {
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.026, 16), lensMat);
    const dir = sl.target.position.clone().sub(sl.position).normalize();
    lens.position.copy(sl.position).addScaledVector(dir, 0.064);
    lens.lookAt(lens.position.clone().add(dir));
    group.add(lens);
    ceilingParts.push(lens);
  }

  // ── Window: soft area light (night blue → golden) ─
  const windowLight = new THREE.RectAreaLight(NIGHT_WINDOW, PARAMS.windowNight, win.width, win.height);
  windowLight.position.copy(winCentre).add(new THREE.Vector3(0.02, 0, 0));
  windowLight.lookAt(winCentre.clone().add(new THREE.Vector3(1, 0, 0)));
  group.add(windowLight);

  // ── Street light outside: cold, from below, throws the window frame on the ceiling ──
  const street = new THREE.SpotLight(STREET_COLOR, PARAMS.street, 0, 0.35, 0.7, 2);
  street.position.set(-HALF_W - 3.2, 0.2, win.centerZ - 1.4);
  street.target.position.set(-0.5, ROOM.height, win.centerZ + 0.6);
  street.castShadow = !lowEnd;
  street.shadow.mapSize.set(1024, 1024);
  street.shadow.bias = -0.0005;
  street.shadow.radius = 3;
  group.add(street, street.target);

  // ── Sun ────────────────────────────────────────
  const sun = new THREE.DirectionalLight(SUN_LOW, 0);
  // Low, coming through the west window, angled slightly north so the patch
  // climbs onto wall 2 and catches the corner of wall 1.
  const sunDir = new THREE.Vector3(1, -0.22, -0.18).normalize();
  sun.position.copy(winCentre).addScaledVector(sunDir, -12);
  sun.target.position.copy(winCentre).addScaledVector(sunDir, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(lowEnd ? 1024 : 2048, lowEnd ? 1024 : 2048);
  const sc = sun.shadow.camera;
  sc.left = -5; sc.right = 5; sc.top = 4; sc.bottom = -4; sc.near = 1; sc.far = 25;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 3;
  group.add(sun, sun.target);

  // Fake light shaft: the window rectangle extruded along the sun direction,
  // additive and fading with distance. Only visible at sunrise.
  const shaftLen = 7.5;
  const shaftGeo = new THREE.BufferGeometry();
  {
    const z0 = win.centerZ - win.width / 2 + 0.07, z1 = win.centerZ + win.width / 2 - 0.07;
    const y0 = win.sill + 0.07, y1 = win.sill + win.height - 0.07;
    const x = -HALF_W + 0.05;
    const c = [
      [x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0],
    ].map((v) => new THREE.Vector3(...(v as [number, number, number])));
    const far = c.map((v) => v.clone().addScaledVector(sunDir, shaftLen));
    const pos: number[] = [];
    const fade: number[] = [];
    const quad = (a: THREE.Vector3, b: THREE.Vector3, cc: THREE.Vector3, dd: THREE.Vector3, fa: number, fb: number) => {
      pos.push(...a.toArray(), ...b.toArray(), ...cc.toArray(), ...a.toArray(), ...cc.toArray(), ...dd.toArray());
      fade.push(fa, fa, fb, fa, fb, fb);
    };
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      quad(c[i], c[j], far[j], far[i], 0, 1);
    }
    shaftGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    shaftGeo.setAttribute('fade', new THREE.Float32BufferAttribute(fade, 1));
  }
  const shaftMat = new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: 0 }, uColor: { value: new THREE.Color(0xffc88a) } },
    vertexShader: `attribute float fade; varying float vFade; void main(){ vFade = fade; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform float uOpacity; uniform vec3 uColor; varying float vFade; void main(){ float a = uOpacity * pow(1.0 - vFade, 1.6) * smoothstep(0.0, 0.08, vFade); gl_FragColor = vec4(uColor * a, 1.0); }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const shaft = new THREE.Mesh(shaftGeo, shaftMat);
  shaft.frustumCulled = false;
  shaft.renderOrder = 5;
  group.add(shaft);

  // A gentle bounce so the sunlit room is not black outside the beam.
  const bounce = new THREE.HemisphereLight(0xffe2c4, 0x5a4535, 0);
  group.add(bounce);

  let envScene: THREE.Scene | null = null;
  let lampMat: THREE.MeshStandardMaterial | null = null;
  let lampOn = true;
  let lampK = 1;

  const api: Lighting = {
    group,
    ceilingParts,
    sun,
    dawn: 0,
    dawnOverride: -1,
    get lampOn() {
      return lampOn;
    },
    set lampOn(v: boolean) {
      lampOn = v;
    },
    setLampOn(on: boolean) {
      lampOn = on;
    },
    attachLamp(bulb, dir, mat) {
      lamp.position.copy(bulb);
      lamp.target.position.copy(bulb).addScaledVector(dir, 1);
      lampFill.position.copy(bulb).addScaledVector(dir, -0.04);
      lampMat = mat;
    },
    async loadEnvironment(renderer, scene) {
      const hdr = await loadHDR('hdr/room.hdr');
      hdr.mapping = THREE.EquirectangularReflectionMapping;
      const pmrem = new THREE.PMREMGenerator(renderer);
      const env = pmrem.fromEquirectangular(hdr).texture;
      hdr.dispose();
      pmrem.dispose();
      scene.environment = env;
      envScene = scene;
      api.update();
    },
    setDawn(d: number) {
      api.dawn = d;
    },
    update() {
      const d = api.dawnOverride >= 0 ? api.dawnOverride : api.dawn;
      const blue = THREE.MathUtils.smoothstep(d, 0.05, 0.45);
      const gold = THREE.MathUtils.smoothstep(d, 0.45, 0.9);
      const full = THREE.MathUtils.smoothstep(d, 0.7, 1.0);

      // Lamp: ease on/off.
      lampK += ((lampOn ? 1 : 0) - lampK) * 0.15;
      lamp.intensity = PARAMS.lamp * lampK;
      lampFill.intensity = PARAMS.lampFill * lampK;
      // Lights stay in the scene (toggling `visible` would recompile every
      // shader); a dark light only stops updating its shadow map.
      lamp.shadow.autoUpdate = lampK > 0.01;
      if (lampMat) lampMat.emissiveIntensity = 6 * lampK;

      // Track spots dim slightly as daylight takes over.
      for (const t of trackLights) t.intensity = PARAMS.track * (1 - 0.55 * full);

      // Street light fades out at blue hour.
      street.intensity = PARAMS.street * (1 - blue);
      street.shadow.autoUpdate = street.intensity > 0.01;

      // Window glow.
      const wc = NIGHT_WINDOW.clone().lerp(BLUE_WINDOW, blue).lerp(GOLD_WINDOW, gold);
      windowLight.color.copy(wc);
      windowLight.intensity = PARAMS.windowNight + (PARAMS.windowDawn - PARAMS.windowNight) * (0.35 * blue + 0.65 * gold);

      // Sun.
      sun.intensity = PARAMS.sun * gold;
      sun.color.copy(SUN_LOW).lerp(SUN_HIGH, full);
      sun.shadow.autoUpdate = sun.intensity > 0.01;
      bounce.intensity = 0.45 * gold;
      shaftMat.uniforms.uOpacity.value = 0.11 * gold;
      shaft.visible = gold > 0.01;

      if (envScene) envScene.environmentIntensity = PARAMS.envNight + (PARAMS.envDay - PARAMS.envNight) * (0.25 * blue + 0.75 * gold);
    },
  };
  api.update();
  return api;
}

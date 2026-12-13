import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

/** One LoadingManager for everything, so the loading screen shows real progress. */
export const manager = new THREE.LoadingManager();

const gltfLoader = new GLTFLoader(manager);
gltfLoader.setMeshoptDecoder(MeshoptDecoder);
const texLoader = new THREE.TextureLoader(manager);
const hdrLoader = new HDRLoader(manager);

const BASE = import.meta.env.BASE_URL;
export const asset = (p: string) => `${BASE}${p.replace(/^\//, '')}`;

let maxAniso = 8;
export function setMaxAnisotropy(n: number): void {
  maxAniso = n;
}

const texCache = new Map<string, THREE.Texture>();

export function loadTexture(path: string, opts: { srgb?: boolean; repeat?: [number, number] } = {}): THREE.Texture {
  const key = `${path}|${opts.srgb}`;
  let tex = texCache.get(key);
  if (!tex) {
    tex = texLoader.load(asset(path));
    tex.colorSpace = opts.srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = maxAniso;
    texCache.set(key, tex);
  }
  if (opts.repeat) {
    tex = tex.clone();
    tex.repeat.set(...opts.repeat);
  }
  return tex;
}

/** Diffuse + normal + ARM (AO, roughness, metalness) PBR set. */
export function pbrMaterial(
  dir: string,
  name: string,
  params: THREE.MeshStandardMaterialParameters & { normalStrength?: number } = {},
): THREE.MeshStandardMaterial {
  const { normalStrength = 1, ...rest } = params;
  const arm = loadTexture(`textures/${dir}/${name}_arm.jpg`);
  const mat = new THREE.MeshStandardMaterial({
    map: loadTexture(`textures/${dir}/${name}_diff.jpg`, { srgb: true }),
    normalMap: loadTexture(`textures/${dir}/${name}_nor.jpg`),
    roughnessMap: arm,
    aoMap: arm,
    aoMapIntensity: 0.6,
    ...rest,
  });
  mat.normalScale.set(normalStrength, normalStrength);
  return mat;
}

const gltfCache = new Map<string, Promise<GLTF>>();

export function loadGLTF(path: string): Promise<GLTF> {
  let p = gltfCache.get(path);
  if (!p) {
    p = gltfLoader.loadAsync(asset(path));
    gltfCache.set(path, p);
  }
  return p;
}

export interface ModelOptions {
  /** Target size of the largest dimension (m), or explicit scale. */
  fit?: number;
  scale?: number;
  /** Put the bottom of the bounding box at y = 0 (default true). */
  ground?: boolean;
  /** Centre the model on x/z (default true). */
  center?: boolean;
  castShadow?: boolean;
  receiveShadow?: boolean;
  /** Target height (y) or width (x) after rotation (m). */
  height?: number;
  width?: number;
  /** Rotation applied to the model before normalizing (radians). */
  rotate?: [number, number, number];
  order?: THREE.EulerOrder;
  /** Per-axis stretch in the model's own axes, applied before rotate. */
  stretch?: [number, number, number];
}

/**
 * Load a GLB and return a wrapper group whose origin is at the bottom centre
 * of the model, scaled to real-world size.
 */
export async function loadModel(path: string, opts: ModelOptions = {}): Promise<THREE.Group> {
  const gltf = await loadGLTF(path);
  const inner = gltf.scene.clone(true);
  // Optional re-orientation (and per-axis stretch in model space) before normalizing.
  if (opts.stretch) inner.scale.multiply(new THREE.Vector3(...opts.stretch));
  if (opts.rotate) inner.rotation.set(opts.rotate[0], opts.rotate[1], opts.rotate[2], opts.order ?? 'XYZ');
  inner.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(inner);
  const size = box.getSize(new THREE.Vector3());
  let s = opts.scale ?? 1;
  if (opts.fit) s = opts.fit / Math.max(size.x, size.y, size.z);
  if (opts.height) s = opts.height / size.y;
  if (opts.width) s = opts.width / size.x;
  inner.scale.multiplyScalar(s);
  box.setFromObject(inner);
  const c = box.getCenter(new THREE.Vector3());
  if (opts.center !== false) inner.position.x -= c.x, inner.position.z -= c.z;
  if (opts.ground !== false) inner.position.y -= box.min.y;
  inner.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) {
      m.castShadow = opts.castShadow ?? true;
      m.receiveShadow = opts.receiveShadow ?? true;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      for (const mat of mats) {
        const t = (mat as THREE.MeshStandardMaterial).map;
        if (t) t.anisotropy = maxAniso;
      }
    }
  });
  const g = new THREE.Group();
  g.add(inner);
  return g;
}

export function loadHDR(path: string): Promise<THREE.DataTexture> {
  return hdrLoader.loadAsync(asset(path));
}

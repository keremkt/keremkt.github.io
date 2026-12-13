import * as THREE from 'three';
import type { Stage } from './scene/stage';
import type GUIType from 'lil-gui';

export const DEBUG = new URLSearchParams(location.search).has('debug');

const r3 = (n: number) => Math.round(n * 100) / 100;
const v = (a: THREE.Vector3 | [number, number, number]) =>
  Array.isArray(a) ? `[${a.map(r3).join(', ')}]` : `[${r3(a.x)}, ${r3(a.y)}, ${r3(a.z)}]`;

export interface DebugApi {
  gui: GUIType;
}

/** Loaded only with `?debug`: OrbitControls, lil-gui and an FPS meter. */
export async function setupDebug(stage: Stage, onReady?: (api: DebugApi) => void): Promise<DebugApi> {
  const [{ default: GUI }, { OrbitControls }] = await Promise.all([
    import('lil-gui'),
    import('three/examples/jsm/controls/OrbitControls.js'),
  ]);

  document.documentElement.classList.add('is-debug');
  const gui = new GUI({ title: 'debug' });

  // FPS meter
  const fpsEl = document.createElement('div');
  fpsEl.className = 'fps';
  document.body.appendChild(fpsEl);
  let frames = 0;
  let last = performance.now();
  stage.onFrame(() => {
    frames++;
    const now = performance.now();
    if (now - last > 500) {
      const info = stage.renderer.info.render;
      fpsEl.textContent = `${Math.round((frames * 1000) / (now - last))} fps · ${info.calls} calls · ${Math.round(info.triangles / 1000)}k tris · p ${stage.progress.toFixed(2)}`;
      frames = 0;
      last = now;
    }
  });

  // Orbit controls (free camera)
  const controls = new OrbitControls(stage.camera, stage.renderer.domElement);
  controls.enabled = false;
  controls.enableDamping = true;
  stage.onFrame(() => controls.enabled && controls.update());

  const cam = gui.addFolder('camera');
  const state = {
    free: false,
    keyframe: 0,
    logCamera() {
      console.log(`pos: ${v(stage.camera.position)}, target: ${v(controls.target)},`);
    },
    copyToKeyframe() {
      const k = stage.path.all[state.keyframe];
      k.pos = [r3(stage.camera.position.x), r3(stage.camera.position.y), r3(stage.camera.position.z)];
      k.target = [r3(controls.target.x), r3(controls.target.y), r3(controls.target.z)];
      stage.path.refresh();
      console.log(`keyframe ${k.at} (${k.note}) updated`);
    },
    goToKeyframe() {
      const k = stage.path.all[state.keyframe];
      stage.camera.position.set(...k.pos);
      controls.target.set(...k.target);
      controls.update();
    },
    printKeyframes() {
      const lines = stage.path.all.map(
        (k) => `  { at: ${k.at}, note: '${k.note ?? ''}', pos: ${v(k.pos)}, target: ${v(k.target)} },`,
      );
      console.log(`export const KEYFRAMES: Keyframe[] = [\n${lines.join('\n')}\n];`);
    },
  };
  cam
    .add(state, 'free')
    .name('free camera (orbit)')
    .onChange((on: boolean) => {
      stage.freeCamera = on;
      controls.enabled = on;
      stage.camera.clearViewOffset();
      if (on) {
        const dir = new THREE.Vector3();
        stage.camera.getWorldDirection(dir);
        controls.target.copy(stage.camera.position).addScaledVector(dir, 2);
      } else {
        stage.resize();
      }
    });
  const options: Record<string, number> = {};
  stage.path.all.forEach((k, i) => (options[`${k.at} ${k.note ?? ''}`] = i));
  cam.add(state, 'keyframe', options);
  cam.add(state, 'goToKeyframe').name('go to keyframe');
  cam.add(state, 'copyToKeyframe').name('camera → keyframe');
  cam.add(state, 'logCamera').name('log camera pose');
  cam.add(state, 'printKeyframes').name('print all keyframes');

  const api = { gui };
  onReady?.(api);
  return api;
}

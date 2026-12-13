import * as THREE from 'three';
import { setMuffled, play } from './audio';
import { t, onLangChange } from './i18n';

/**
 * Wear the paragliding helmet: the model leaves its hook, a visor frame
 * darkens the edges of the view and sounds get a little muffled. It stays
 * on while you move through the room, until you take it off.
 */
export interface Helmet {
  readonly worn: boolean;
  toggle(): void;
}

export function setupHelmet(model: THREE.Object3D | undefined, onChange: () => void): Helmet {
  let worn = false;
  const visor = document.createElement('div');
  visor.className = 'visor';
  visor.setAttribute('aria-hidden', 'true');
  const off = document.createElement('button');
  off.type = 'button';
  off.className = 'visor-off';
  off.hidden = true;
  document.body.append(visor, off);
  const label = () => (off.textContent = `✕  ${t().ui.removeHelmet}`);
  label();
  onLangChange(label);

  function set(on: boolean): void {
    worn = on;
    if (model) model.visible = !on;
    document.documentElement.classList.toggle('is-helmet', on);
    off.hidden = !on;
    setMuffled(on);
    play('button');
    onChange();
  }
  off.addEventListener('click', () => set(false));
  return {
    get worn() {
      return worn;
    },
    toggle: () => set(!worn),
  };
}

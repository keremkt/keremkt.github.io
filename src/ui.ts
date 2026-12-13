import { MODEL_CREDITS } from './content/credits';
import { STOP_IDS, type StopId } from './content/types';
import { getLang, t } from './i18n';

export const LINKS = {
  github: 'https://github.com/keremkt',
  instagram: 'https://instagram.com/keremktas',
  linkedin: 'https://www.linkedin.com/in/kerem-karatas/',
};

/** The address is assembled at runtime so it never appears in the HTML. */
export function email(): string {
  const user = ['kerem', 'karatas', '888'].join('');
  const host = ['gmail', 'com'].join('.');
  return `${user}@${host}`;
}

export function buildStops(main: HTMLElement): HTMLElement[] {
  main.innerHTML = '';
  return STOP_IDS.map((id) => {
    const section = document.createElement('section');
    section.className = `stop stop--${id}`;
    section.id = id;
    section.dataset.stop = id;
    section.setAttribute('aria-labelledby', `${id}-title`);
    const doc = document.createElement('article');
    doc.className = `doc doc--${id}`;
    section.appendChild(doc);
    main.appendChild(section);
    return section;
  });
}

export function renderStopTexts(sections: HTMLElement[]): void {
  const c = t();
  sections.forEach((section) => {
    const id = section.dataset.stop as StopId;
    const doc = section.querySelector<HTMLElement>('.doc')!;
    const d = c.stops[id].doc;
    const esc = (x: string) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const label = d?.label ? `<div class="doc__label" aria-hidden="true">${esc(d.label)}</div>` : '';
    const meta = d?.meta?.length
      ? `<div class="doc__meta" aria-hidden="true">${d.meta.map((m) => `<span>${esc(m)}</span>`).join('')}</div>`
      : '';
    doc.innerHTML = `<div class="doc__inner">${label}<div class="doc__body">${c.stops[id].html}</div>${meta}</div>`;
    const h = doc.querySelector('h1, h2');
    if (h) h.id = `${id}-title`;
    const contact = doc.querySelector<HTMLElement>('[data-contact]');
    if (contact) renderContact(contact);
  });
}

function renderContact(el: HTMLElement): void {
  const c = t();
  const mail = email();
  el.innerHTML = '';
  const items: [string, string, string][] = [
    ['GitHub', LINKS.github, 'github'],
    ['Instagram', LINKS.instagram, 'instagram'],
    ['LinkedIn', LINKS.linkedin, 'linkedin'],
  ];
  const list = document.createElement('ul');
  list.className = 'contact__list';
  for (const [label, href, key] of items) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener me';
    a.className = `contact__link contact__link--${key}`;
    a.textContent = label;
    li.appendChild(a);
    list.appendChild(li);
  }
  const li = document.createElement('li');
  const a = document.createElement('a');
  a.href = `mailto:${mail}`;
  a.className = 'contact__link contact__link--email';
  a.textContent = c.ui.emailLabel;
  a.title = mail;
  li.appendChild(a);
  list.appendChild(li);
  el.appendChild(list);
  const addr = document.createElement('p');
  addr.className = 'contact__addr';
  addr.textContent = mail;
  el.appendChild(addr);
  el.appendChild(renderCredits());
}

/** CC BY models must be credited; the list lives under the contact links. */
function renderCredits(): HTMLElement {
  const c = t();
  const det = document.createElement('details');
  det.className = 'credits';
  const sum = document.createElement('summary');
  sum.textContent = c.ui.credits;
  det.appendChild(sum);
  const p = document.createElement('p');
  p.textContent = c.ui.creditsModels;
  det.appendChild(p);
  const ul = document.createElement('ul');
  for (const m of MODEL_CREDITS) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = m.url;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = m.name;
    li.append(a, ` ${c.ui.by} ${m.author} (${m.license})`);
    ul.appendChild(li);
  }
  det.appendChild(ul);
  const o = document.createElement('p');
  o.textContent = c.ui.creditsOther;
  det.appendChild(o);
  return det;
}

export function buildRail(nav: HTMLElement, onSelect: (i: number) => void): HTMLAnchorElement[] {
  nav.innerHTML = '';
  const ol = document.createElement('ol');
  const links = STOP_IDS.map((id, i) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = `#${id}`;
    a.className = 'rail__item';
    a.dataset.index = String(i);
    a.innerHTML = '<span class="rail__dot" aria-hidden="true"></span><span class="rail__year"></span><span class="rail__name"></span>';
    a.addEventListener('click', (e) => {
      e.preventDefault();
      onSelect(i);
    });
    li.appendChild(a);
    ol.appendChild(li);
    return a;
  });
  nav.appendChild(ol);
  return links;
}

export function renderRail(nav: HTMLElement, links: HTMLAnchorElement[]): void {
  const c = t();
  nav.setAttribute('aria-label', c.ui.timelineAria);
  links.forEach((a, i) => {
    const s = c.stops[STOP_IDS[i]];
    a.querySelector('.rail__year')!.textContent = s.year;
    a.querySelector('.rail__name')!.textContent = s.rail;
    a.setAttribute('aria-label', s.year ? `${s.rail}, ${s.year}` : s.rail);
  });
}

export function setActiveRail(links: HTMLAnchorElement[], active: number): void {
  links.forEach((a, i) => {
    const on = i === active;
    a.classList.toggle('is-active', on);
    a.classList.toggle('is-past', i < active);
    if (on) a.setAttribute('aria-current', 'step');
    else a.removeAttribute('aria-current');
  });
}

export function renderChrome(soundOn: boolean): void {
  const c = t();
  const lang = getLang();
  document.documentElement.lang = lang;
  document.title = c.meta.title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', c.meta.description);
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n as keyof typeof c.ui;
    const val = c.ui[key];
    if (typeof val === 'string') el.textContent = val;
  });
  const langBtn = document.getElementById('lang-toggle')!;
  langBtn.innerHTML = `<span class="${lang === 'en' ? 'is-on' : ''}">EN</span><span class="sep">/</span><span class="${lang === 'tr' ? 'is-on' : ''}">TR</span>`;
  // The accessible name starts with the visible text ("EN / TR").
  langBtn.setAttribute('aria-label', `EN / TR. ${c.ui.langAria}`);
  renderSoundButton(soundOn);
}

export function renderSoundButton(on: boolean): void {
  const c = t();
  const btn = document.getElementById('sound-toggle')!;
  btn.innerHTML = `<span class="sound-icon ${on ? 'is-on' : ''}" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span>${on ? c.ui.soundOn : c.ui.soundOff}</span>`;
  btn.setAttribute('aria-pressed', String(on));
  btn.setAttribute('aria-label', on ? c.ui.soundOnAria : c.ui.soundOffAria);
}

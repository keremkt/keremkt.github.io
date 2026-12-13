import en from './content/en';
import tr from './content/tr';
import type { Content, Lang } from './content/types';

const STORAGE_KEY = 'kk-lang';
const CONTENT: Record<Lang, Content> = { en, tr };

function initialLang(): Lang {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'tr' || q === 'en') return q;
  try {
    const s = localStorage.getItem(STORAGE_KEY);
    if (s === 'tr' || s === 'en') return s;
  } catch {
    /* storage unavailable */
  }
  return 'en';
}

let lang: Lang = initialLang();
const listeners = new Set<(l: Lang) => void>();

export function getLang(): Lang {
  return lang;
}

export function t(): Content {
  return CONTENT[lang];
}

export function setLang(next: Lang): void {
  if (next === lang) return;
  lang = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* ignore */
  }
  const url = new URL(location.href);
  if (next === 'tr') url.searchParams.set('lang', 'tr');
  else url.searchParams.delete('lang');
  history.replaceState(history.state, '', url);
  listeners.forEach((fn) => fn(next));
}

export function onLangChange(fn: (l: Lang) => void): void {
  listeners.add(fn);
}

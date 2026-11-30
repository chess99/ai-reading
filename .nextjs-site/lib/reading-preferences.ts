export type ThemePreference = 'light' | 'dark' | 'system';
export type FontSizePreference = 'sm' | 'md' | 'lg' | 'xl';

export interface ReadingPreferences {
  theme: ThemePreference;
  fontSize: FontSizePreference;
}

export const PREFERENCES_STORAGE_KEY = 'ai-reading:preferences';
export const PREFERENCES_CHANGE_EVENT = 'ai-reading:preferences-change';

export const DEFAULT_PREFERENCES: ReadingPreferences = {
  theme: 'light',
  fontSize: 'md',
};

export const THEME_COLORS: Record<'light' | 'dark', string> = {
  light: '#fffdf8',
  dark: '#191714',
};

export function normalizePreferences(raw: unknown): ReadingPreferences {
  const input = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const theme: ThemePreference =
    input.theme === 'dark' || input.theme === 'system' || input.theme === 'light'
      ? input.theme
      : DEFAULT_PREFERENCES.theme;
  const fontSize: FontSizePreference =
    input.fontSize === 'sm' || input.fontSize === 'md' || input.fontSize === 'lg' || input.fontSize === 'xl'
      ? input.fontSize
      : DEFAULT_PREFERENCES.fontSize;
  return { theme, fontSize };
}

export function resolveTheme(theme: ThemePreference, systemPrefersDark: boolean): 'light' | 'dark' {
  if (theme === 'system') return systemPrefersDark ? 'dark' : 'light';
  return theme;
}

export function readPreferences(): ReadingPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFERENCES;
  try {
    const raw = localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    return normalizePreferences(JSON.parse(raw));
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(next: ReadingPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(normalizePreferences(next)));
  } catch { /* 存储不可用时仅更新当前页面外观。 */ }
}

export function applyPreferences(pref: ReadingPreferences): 'light' | 'dark' {
  const normalized = normalizePreferences(pref);
  const systemDark = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)').matches
    : false;
  const effectiveTheme = resolveTheme(normalized.theme, systemDark);
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.dataset.theme = effectiveTheme;
    root.dataset.fontSize = normalized.fontSize;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_COLORS[effectiveTheme]);
  }
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new Event(PREFERENCES_CHANGE_EVENT));
  }
  return effectiveTheme;
}

export function subscribeSystemTheme(callback: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {};
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

export const PREFERENCES_INIT_SCRIPT = `(function(){try{var raw=localStorage.getItem('${PREFERENCES_STORAGE_KEY}');var p=raw?JSON.parse(raw):{};var t=p&&p.theme==='dark'?'dark':p&&p.theme==='system'?(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):'light';var f=p&&(p.fontSize==='sm'||p.fontSize==='md'||p.fontSize==='lg'||p.fontSize==='xl')?p.fontSize:'md';var r=document.documentElement;r.dataset.theme=t;r.dataset.fontSize=f;var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='dark'?'${THEME_COLORS.dark}':'${THEME_COLORS.light}');}catch(e){}})();`;

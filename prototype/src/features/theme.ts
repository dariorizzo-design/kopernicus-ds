/** Tema del prototipo: chiaro, scuro o come il dispositivo. Si ricorda nel browser e si applica a tutta la pagina. */
const KEY = 'kopernicus-proto-theme';

export type Theme = 'light' | 'dark' | 'system';

export const getTheme = (): Theme => {
  const v = localStorage.getItem(KEY);
  return v === 'dark' || v === 'system' ? v : 'light';
};

const query = () => window.matchMedia('(prefers-color-scheme: dark)');
const resolve = (theme: Theme) => (theme === 'system' ? (query().matches ? 'dark' : 'light') : theme);

export function applyTheme(theme: Theme) {
  document.documentElement.setAttribute('data-bs-theme', resolve(theme));
  localStorage.setItem(KEY, theme);
}

// Con "Come il dispositivo" il tema segue il sistema anche quando cambia mentre la pagina è aperta
query().addEventListener('change', () => { if (getTheme() === 'system') applyTheme('system'); });

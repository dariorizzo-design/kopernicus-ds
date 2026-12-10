/** Tema chiaro o scuro del prototipo (solo per provare): si ricorda nel browser e si applica a tutta la pagina. */
const KEY = 'kopernicus-proto-theme';

export type Theme = 'light' | 'dark';

export const getTheme = (): Theme => (localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light');

export function applyTheme(theme: Theme) {
  document.documentElement.setAttribute('data-bs-theme', theme);
  localStorage.setItem(KEY, theme);
}

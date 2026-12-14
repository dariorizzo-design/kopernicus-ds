// Genera src/styles/tokens.css a partire da tokens/figma-variables.json
// (export delle variabili del file Figma "Kopernicus Design system").
//
// Regole di naming:
// - Primitives        -> --kp-<nome con "/" sostituiti da "-">   es. color/blue/500 -> --kp-color-blue-500
// - Semantic          -> --bs-<nome Bootstrap> quando Bootstrap 5.3 ha la stessa variabile,
//                        altrimenti --kp-<nome>                   es. body-bg -> --bs-body-bg, primary-text -> --kp-primary-text
// - Components        -> --kp-<nome>                              es. event/teal/bg -> --kp-event-teal-bg
// Light va su :root e [data-bs-theme=light], Dark su [data-bs-theme=dark].
// Di norma solo Semantic cambia tra Light e Dark: Components punta a Semantic. Eccezione: i token Components con un
// valore diverso in Dark (es. event/teal/bg) vanno in un blocco [data-bs-theme=dark] dopo quello dei Components.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(path.join(root, 'tokens/figma-variables.json'), 'utf8'));
const { Primitives, Semantic, Components } = data.collections;

// Nomi Semantic di Figma che in Bootstrap hanno un nome diverso.
const BS_RENAME = {
  'body-color-secondary': 'secondary-color',
  'body-color-tertiary': 'tertiary-color',
  'body-secondary-bg': 'secondary-bg',
  'body-tertiary-bg': 'tertiary-bg',
};
const THEME = ['primary', 'secondary', 'success', 'info', 'warning', 'danger'];
const BS_SEMANTIC = new Set([
  ...THEME,
  ...THEME.flatMap(c => [`${c}-text-emphasis`, `${c}-bg-subtle`, `${c}-border-subtle`]),
  'body-color', 'body-bg', 'emphasis-color', 'border-color', 'border-color-translucent',
  'link-color', 'link-hover-color', ...Object.keys(BS_RENAME),
]);
// Variabili Bootstrap che vogliono anche la versione "-rgb".
const BS_RGB = new Set([...THEME, 'body-color', 'body-bg', 'emphasis-color', 'secondary-color', 'tertiary-color', 'secondary-bg', 'tertiary-bg', 'link-color', 'link-hover-color']);
// Token Components che corrispondono a variabili Bootstrap.
const BS_COMPONENT_ALIAS = {
  'form/valid/color': 'form-valid-color',
  'form/valid/border-color': 'form-valid-border-color',
  'form/invalid/color': 'form-invalid-color',
  'form/invalid/border-color': 'form-invalid-border-color',
};

const slug = n => n.replace(/\//g, '-');
const cssName = (collection, name) => {
  if (collection === 'Semantic') return BS_SEMANTIC.has(name) ? `--bs-${BS_RENAME[name] ?? name}` : `--kp-${name}`;
  return `--kp-${slug(name)}`;
};
const owner = name => (name in Primitives.vars ? 'Primitives' : name in Semantic.vars ? 'Semantic' : 'Components');

const REM = /^(spacer|font-size|border-radius)\//;
function literal(name, type, value) {
  if (type === 'C') {
    const [r, g, b, a] = value;
    if (a === 1) return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }
  if (type === 'S') return name.includes('monospace')
    ? `"${value}", SFMono-Regular, Menlo, Monaco, Consolas, monospace`
    : `"${value}", system-ui, -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif`;
  if (name.startsWith('font-weight/')) return String(value);
  if (name.startsWith('line-height/')) return String(value / 100);
  if (name === 'border-radius/pill') return '50rem';
  if (REM.test(name)) return value === 0 ? '0' : `${value / 16}rem`;
  return `${value}px`;
}

const isPerMode = entry => Array.isArray(entry.v) && entry.v.length === 2 && typeof entry.v[0] !== 'number';

function value(collection, name, entry, mode) {
  const v = isPerMode(entry) ? entry.v[mode] : entry.v;
  if (typeof v === 'string' && v.startsWith('@')) { const target = v.slice(1); return `var(${cssName(owner(target), target)})`; }
  return literal(name, entry.t, v);
}
function resolveRgb(name, mode) {
  const col = owner(name); const entry = data.collections[col].vars[name];
  const v = isPerMode(entry) ? entry.v[mode] : entry.v;
  if (typeof v === 'string' && v.startsWith('@')) return resolveRgb(v.slice(1), mode);
  return v.slice(0, 3).join(', ');
}

const lines = { prim: [], light: [], dark: [], comp: [], compDark: [] };
for (const [name, e] of Object.entries(Primitives.vars)) lines.prim.push(`  ${cssName('Primitives', name)}: ${literal(name, e.t, e.v)};`);
for (const [name, e] of Object.entries(Semantic.vars)) {
  const css = cssName('Semantic', name);
  // In Dark si ridichiara anche un valore identico se punta a un altro token Semantic:
  // le variabili CSS si risolvono dove sono dichiarate, quindi va ricalcolato nel tema scuro.
  const aliasesSemantic = !isPerMode(e) && typeof e.v === 'string' && e.v.startsWith('@') && owner(e.v.slice(1)) === 'Semantic';
  for (const [mode, bucket] of [[0, 'light'], [1, 'dark']]) {
    if (mode === 1 && !isPerMode(e) && !aliasesSemantic) continue;
    lines[bucket].push(`  ${css}: ${value('Semantic', name, e, mode)};`);
    const bsName = css.replace('--bs-', '');
    if (css.startsWith('--bs-') && BS_RGB.has(bsName)) {
      const rgb = resolveRgb(name, mode);
      if (rgb && !(e.t === 'C' && (isPerMode(e) ? e.v[mode] : e.v)?.[3] < 1)) lines[bucket].push(`  ${css}-rgb: ${rgb};`);
    }
  }
}
const declared = new Map(); // nome CSS -> token Figma, per intercettare collisioni
for (const [col, vars] of [['Primitives', Primitives.vars], ['Semantic', Semantic.vars]]) for (const n of Object.keys(vars)) declared.set(cssName(col, n), `${col}:${n}`);
for (const [name, e] of Object.entries(Components.vars)) {
  const css = cssName('Components', name);
  // Es. Components "focus/ring-color" -> Semantic "focus-ring-color": stesso nome CSS, è già dichiarato.
  // Riscriverlo creerebbe un riferimento a se stesso (variabile non valida).
  if (typeof e.v === 'string' && e.v.startsWith('@') && cssName(owner(e.v.slice(1)), e.v.slice(1)) === css) continue;
  if (declared.has(css)) throw new Error(`Collisione: ${name} e ${declared.get(css)} producono entrambi ${css}`);
  declared.set(css, `Components:${name}`);
  lines.comp.push(`  ${css}: ${value('Components', name, e, 0)};`);
  if (isPerMode(e)) lines.compDark.push(`  ${css}: ${value('Components', name, e, 1)};`);
  if (BS_COMPONENT_ALIAS[name]) lines.comp.push(`  --bs-${BS_COMPONENT_ALIAS[name]}: var(${cssName('Components', name)});`);
}
for (const s of data.effectStyles) {
  const e = s.e.map(x => `${x.x}px ${x.y}px ${x.r}px ${x.s}px ${literal('', 'C', x.c)}`).join(', ');
  lines.comp.push(`  --kp-${s.n}: ${e};`);
}

const css = `/* File generato da scripts/build-tokens.mjs — non modificarlo a mano.
 * Sorgente: tokens/figma-variables.json (variabili del file Figma "Kopernicus Design system").
 * Per aggiornarlo: riesporta le variabili da Figma e lancia \`npm run tokens\`. */

/* Primitives */
:root {
${lines.prim.join('\n')}
}

/* Semantic · Light (default) */
:root,
[data-bs-theme="light"] {
${lines.light.join('\n')}
}

/* Semantic · Dark */
[data-bs-theme="dark"] {
  color-scheme: dark;
${lines.dark.join('\n')}
}

/* Components (puntano a Semantic: valgono per Light e Dark) */
:root,
[data-bs-theme] {
${lines.comp.join('\n')}
}

/* Components · Dark (solo i token con un valore diverso in Dark) */
[data-bs-theme="dark"] {
${lines.compDark.join('\n')}
}
`;
writeFileSync(path.join(root, 'src/styles/tokens.css'), css);
console.log(`tokens.css: ${lines.prim.length} primitivi, ${lines.light.length} light, ${lines.dark.length} dark, ${lines.comp.length} componenti, ${lines.compDark.length} componenti dark`);

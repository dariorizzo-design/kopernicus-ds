// Prepara la cartella `site/` da pubblicare: pagina iniziale, Storybook (storybook-static), prototipo (prototype/dist)
// e un 404.html che fa funzionare i link diretti alle pagine del prototipo (GitHub Pages non ha il "rewrite" delle app a pagina singola).
// Uso: node scripts/assemble-site.mjs <nome-repository>
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repo = process.argv[2] ?? 'kopernicus-ds';
const site = path.join(root, 'site');

rmSync(site, { recursive: true, force: true });
mkdirSync(site, { recursive: true });
cpSync(path.join(root, 'storybook-static'), path.join(site, 'storybook'), { recursive: true });
cpSync(path.join(root, 'prototype/dist'), path.join(site, 'prototype'), { recursive: true });
writeFileSync(path.join(site, '.nojekyll'), '');

writeFileSync(path.join(site, 'index.html'), `<!doctype html>
<html lang="it">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Kopernicus Design System</title>
<style>
  body { margin: 0; font-family: system-ui, sans-serif; color: #212529; background: #f8f9fa; }
  main { max-width: 640px; margin: 0 auto; padding: 64px 24px; }
  h1 { margin: 0 0 8px; font-size: 28px; }
  p { margin: 0 0 32px; color: #6c757d; }
  a.card { display: block; margin-bottom: 16px; padding: 20px 24px; color: inherit; text-decoration: none; background: #fff; border: 1px solid #dee2e6; border-radius: 12px; }
  a.card:hover { border-color: #0d6efd; }
  a.card strong { display: block; font-size: 18px; margin-bottom: 4px; }
  a.card span { color: #6c757d; font-size: 14px; }
</style>
</head>
<body>
<main>
  <h1>Kopernicus Design System</h1>
  <p>Catalogo dei componenti e prototipo dell'app.</p>
  <a class="card" href="storybook/"><strong>Storybook</strong><span>Componenti, varianti, token e linee guida, con tema chiaro e scuro.</span></a>
  <a class="card" href="prototype/"><strong>Prototipo</strong><span>L'app costruita con i componenti del design system (dati finti).</span></a>
</main>
</body>
</html>
`);

// 404: un link diretto come /<repo>/prototype/cartellino rimanda alla pagina iniziale del prototipo, che ripristina l'indirizzo.
writeFileSync(path.join(site, '404.html'), `<!doctype html>
<html lang="it"><head><meta charset="UTF-8" /><title>Kopernicus</title>
<script>
  var base = '/${repo}/prototype/';
  var p = location.pathname;
  if (p.indexOf(base) === 0) {
    location.replace(base + '?p=' + encodeURIComponent(p.slice(base.length) + location.search + location.hash));
  } else {
    location.replace('/${repo}/');
  }
</script></head><body></body></html>
`);
console.log('site/ pronto');

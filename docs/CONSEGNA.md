# Kopernicus Design System — nota di consegna

## Dove si vede (online)

| | Indirizzo |
|---|---|
| Pagina iniziale | https://dariorizzo-design.github.io/kopernicus-ds/ |
| **Storybook**: componenti, varianti, token, linee guida | https://dariorizzo-design.github.io/kopernicus-ds/storybook/ |
| **Prototipo** dell'app (dati finti) | https://dariorizzo-design.github.io/kopernicus-ds/prototype/ |
| Codice | https://github.com/dariorizzo-design/kopernicus-ds |

Le pagine si aggiornano da sole a ogni push su `main` (workflow GitHub Actions in `.github/workflows/pages.yml`).
Nel prototipo, in **Preferenze**, c'è un interruttore "Tema scuro" per vedere la dark mode.

## Cosa contiene il repository

- **Il design system** (`src/`): componenti React 19 + TypeScript sopra Bootstrap 5.3, icone Lucide, font Roboto. Ogni componente ha la sua cartella
  `src/components/<Componente>/` con il codice, gli stili (`.scss`), le storie Storybook e, dove servono, i test.
- **I token** (colori, spaziature, raggi, ombre): stanno in `src/styles/tokens.css`, con tema chiaro e scuro tramite `data-bs-theme="light|dark"` su `<html>`.
  I ritocchi successivi sono in `src/styles/tokens-overrides.css`, caricato dopo `tokens.css`. `scripts/build-tokens.mjs` (`npm run tokens`) rigenera
  `tokens.css` da `tokens/figma-variables.json`, ma **oggi non va lanciato**: cancellerebbe alcuni ritocchi fatti direttamente in `tokens.css`
  (`--bs-warning-icon`, `--kp-event-yellow-icon`, `--kp-hover-bg`, `--kp-card-border-radius`).
- **Il prototipo** (`prototype/`): un'app a parte che usa i componenti veri del DS (importati da `src/`, non copiati). Serve a provare le schermate
  (Dashboard, Presenze, Giustificativi, Note spese, Preferenze) prima di portarle nella piattaforma. **Non è codice di produzione**: dati finti
  (`prototype/src/data/mock.ts`), nessun backend.

Il prototipo è la parte da guardare per capire *come* si compongono i componenti; Storybook per capire *cosa* c'è e con quali proprietà.

## Come avviarlo in locale

```bash
npm install
npm run dev            # Storybook su http://localhost:6006
npm run prototype      # prototipo su http://localhost:5174
npm test               # test (interazioni, accessibilità, tastiera)
npm run build          # token + controllo TypeScript + Storybook statico
npm run build-prototype
```

Serve Node 22 o più recente.

## Cose da sapere

- **Chip verde e viola in dark mode:** il fondo (`--kp-event-teal-bg` `#093c2b`, `--kp-event-purple-bg` `#211340`) è definito in
  `src/styles/tokens-overrides.css`, non in `tokens.css`. Gli avatar e gli altri colori non cambiano.
- **Aggiunte al DS fatte durante il prototipo:** `Table` con intestazione ferma
  (`stickyHeader`, `stickyTop`), `Card` con `actionsAlign` e piede senza linea, `EmployeeCalendar` con "+N" al posto dello scroll e chip con orario
  alto 20 px nella vista stretta, `MenuItem` senza salto di 4 px a fine animazione.
- **Il numero di giorni "da giustificare" non include oggi**: un giorno diventa da giustificare dopo la mezzanotte (la Dashboard mantiene il
  bottone "Giustifica oggi" sulla card Oggi).

## Questioni ancora aperte (da decidere con il prodotto)

- **Ferie e ROL:** si riportano all'infinito o scadono (in Italia di solito entro 18 mesi)? Anno solare o anno di maturazione? Il filtro per anno
  va sul periodo richiesto o sulla data di invio, e come si trattano le richieste a cavallo di due anni? Nel prototipo i saldi per anno sono finti.
- **Tabelle sotto i 768 px:** nascondere colonne o passare a schede? Non deciso.
- **Titoli lunghi nel List Group** (Comunicazioni): oggi si tagliano con "…". Da rivalutare con titoli reali o su telefono.
- **"N risultati" sopra la tabella** e conteggi delle schede che seguono la ricerca: non deciso.
- **Bozze delle note spese:** la scheda è stata tolta, ma lo stato "bozza" esiste ancora nel prototipo.

## Dove guardare per le scelte di design

La cronologia dei commit (`git log`) racconta passo per passo cosa è stato cambiato e perché. Per i componenti, i commenti in cima ai file
`.scss` riportano i valori usati (padding, raggi, altezze).

# Prototipo Kopernicus

App a parte per progettare le interazioni con i **componenti veri** della libreria (si importano da `../src`, non sono copiati: se un componente cambia, il prototipo cambia).

```bash
npm run prototype
```

Si apre su http://localhost:5174. Funziona solo in locale.

## Com'è fatto

- `src/layout/AppShell.tsx`: struttura comune. **Opzione A**: da 992 px menu laterale esteso, da 768 px compresso, sotto 768 px Tab Bar in basso.
- `src/pages/`: una pagina per file, ognuna con il suo indirizzo (`/cartellino`, `/richieste`, `/profilo`).
- `src/data/mock.ts`: dati finti (assenze, festivi), da modificare a mano. Le azioni cambieranno lo stato in memoria.
- `src/prototype.scss`: stili del prototipo (margini provvisori come nel Figma).

## Stato

- Fatto: struttura della pagina, **Il mio cartellino** (riepiloghi e calendario).
- Da fare: flusso *Giustifica* (servono Bottom sheet e Justify Modal), vista a puntini con agenda del calendario su telefono, pagine *Richieste* e *Profilo*.

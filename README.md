# Kopernicus DS

Libreria di componenti React del design system Kopernicus, documentata e testata in Storybook.

- **React 19 + Vite**, come la piattaforma Kopernicus
- **Bootstrap 5.3** (solo CSS/SCSS) come base dello stile
- **Token dal file Figma** "Kopernicus Design system", con Light e Dark
- **Icone Lucide** (`lucide-react`)
- **Font Roboto e Roboto Mono**, caricati in locale con `@fontsource`

## Comandi

```bash
npm install          # installa le dipendenze
npm run dev          # Storybook su http://localhost:6006
npm test             # test delle story (interazioni + accessibilità) e test con tastiera reale
npm run tokens       # rigenera src/styles/tokens.css da tokens/figma-variables.json
npm run build        # token + controllo TypeScript + Storybook statico in storybook-static/
```

## Struttura

```
tokens/figma-variables.json   export delle variabili Figma (sorgente dei token)
scripts/build-tokens.mjs      genera src/styles/tokens.css
src/styles/
  bootstrap.scss              Bootstrap 5.3 con i valori di compilazione del DS (font, spaziature, raggi)
  tokens.css                  variabili CSS generate (non modificare a mano)
  index.ts                    importa font → Bootstrap → token, in quest'ordine
src/components/<Componente>/
  <Componente>.tsx            componente React
  <Componente>.scss           stili, sopra le classi Bootstrap
  <Componente>.stories.tsx    story Storybook (controls = proprietà Figma) e test di interazione
  <Componente>.test.tsx       test con tastiera/mouse reali, quando servono (es. :focus-visible)
src/index.ts                  punto di ingresso della libreria
```

## Token

I token arrivano dalle tre collezioni di variabili Figma:

| Collezione Figma | Variabili CSS | Esempio |
|---|---|---|
| Primitives | `--kp-*` | `color/blue/500` → `--kp-color-blue-500` |
| Semantic | `--bs-*` se Bootstrap ha la stessa variabile, altrimenti `--kp-*` | `body-bg` → `--bs-body-bg`, `primary-text` → `--kp-primary-text` |
| Components | `--kp-*` | `event/teal/bg` → `--kp-event-teal-bg` |

- **Dark mode**: `data-bs-theme="dark"` su `<html>` (o su un contenitore), come in Bootstrap e nella piattaforma.
- Solo la collezione **Semantic** cambia tra Light e Dark. I token **Components** puntano sempre a un token Semantic: un colore nuovo che cambia con il tema va creato prima in Semantic. Lo script si ferma con un errore se non è così.
- Per aggiornare i token: riesportare le variabili da Figma in `tokens/figma-variables.json` e lanciare `npm run tokens`.

## Form

Regola unica per lo spazio tra i campi (Input Text, Select, Textarea, Input Group, Date Picker...). Esempi in Storybook: **Linee guida › Form**.

- **16 px tra i campi**, in verticale e in orizzontale: token `--kp-form-gap` (Figma: variabile Components `form/gap` → `spacer/3`).
- I campi **non hanno margini esterni**: lo spazio lo mette il contenitore `kp-form-grid` (stili in `src/styles/forms.scss`).
- La **riga d'aiuto c'è solo quando ha un testo** (aiuto o messaggio di validazione). Quando compare un errore i campi sotto scendono di 25 px.
- **Una colonna** è la scelta predefinita (`kp-form-grid`).
- **Due colonne** (`kp-form-grid kp-form-grid-2`) solo per campi corti e collegati (Nome/Cognome, CAP/Città). Le colonne sono larghe almeno 16rem: se lo spazio non basta, per esempio su mobile, si torna a una colonna. `kp-form-grid__full` fa occupare a un campo tutta la riga.
- In una **Card** il form va nel contenuto (`children`), 24 px sotto il testo.

```tsx
<div className="kp-form-grid kp-form-grid-2">
  <InputText label="Nome" />
  <InputText label="Cognome" />
  <InputText label="Email" className="kp-form-grid__full" />
</div>
```

## Come aggiungere un componente

1. Leggere il componente in Figma: proprietà (varianti, booleani, swap), misure e token usati.
2. Scrivere il componente React con proprietà con gli **stessi nomi e valori** di Figma (es. `variant`, `color`, `size`).
3. Partire dalle classi Bootstrap e sovrascrivere solo ciò che il DS fa diversamente, usando i token (`var(--bs-*)`, `var(--kp-*)`), mai colori fissi.
4. Selettori con il prefisso `kp-` e sempre "classe base + modificatore" (es. `.kp-btn.kp-btn-md`), così vincono su Bootstrap a prescindere dall'ordine di caricamento dei CSS.
5. Story:
   - `Playground` con i controls (il focus si prova con il tasto Tab dopo aver cliccato nell'area del componente);
   - esempi (varianti, taglie, **Stati** affiancati) con `tags: ['!dev']`: non compaiono nell'elenco, ma nella pagina Docs;
   - test di interazione nel `play`, con `tags: ['!dev', '!autodocs']`: girano nei test ma non si vedono.
   Nell'elenco di sinistra restano solo **Docs** e **Playground**.
   - **Pannello Controls: solo le proprietà di Figma**, nell'ordine di Figma e con **nomi comuni a tutto il DS**
     (lo stesso concetto ha lo stesso nome in ogni componente):

     | Nome | Controllo | | Nome | Controllo |
     |---|---|---|---|---|
     | Label | testo | | Size | select |
     | Help text | testo | | Color | select |
     | Feedback text | testo | | Style | select |
     | Placeholder | testo | | State | select |
     | Value | testo / select | | Icon, Icon Left, Icon Right | select |
     | Show Label, Show Checkbox, Show Item 5/6 | interruttore | | Notification | numero |

     Le proprietà di un componente annidato stanno in un gruppo con il suo nome (es. nel Select il gruppo **Dropdown**:
     Show Checkbox, Icon, Items; Show Checkbox rende il Select a scelta multipla).
     Dove c'è, **Show Label** è il primo controllo. Negli esempi le opzioni sono anonime (Value 1, Value 2...).
     Le scelte tra più valori sono **select**, mai radio button. **State** è un solo select con gli stati che si
     possono impostare (es. default, disabled, readonly, valid, invalid): hover e focus li fa il browser e si provano
     con il mouse e con Tab. Se State corrisponde a più prop (`disabled`, `readOnly`, `validation`) si usa
     `src/storybook/state.ts`; se corrisponde a una sola prop basta un `mapping` (es. Button: default → `disabled: false`).
     L'ordine dei controlli è quello degli `argTypes` scritti nella story (per questo Input Text e Select non usano
     `component` nel meta) oppure, con `component`, quello delle prop nell'interfaccia del componente.
   - Le proprietà che servono solo nel codice (eventi come `onChange`, `name`, `id`, `className`, attributi ARIA, `ref`...)
     si tolgono dal pannello con `hideFromControls(...)` e si spiegano nella sezione **"Per gli sviluppatori"** in fondo
     alla Docs, con il parametro `devDocs` (vedi `src/storybook/devDocs.ts`), dicendo a quale proprietà di Figma corrispondono.
6. `npm test`: le story falliscono se axe trova problemi di accessibilità (contrasto, nomi accessibili...).

## Decisioni prese

- Componenti base (es. **Input Field**, la base di Input Text, Select e Textarea): non sono esportati dalla libreria e in Storybook stanno nel gruppo **Base**, con la nota che servono ad altri componenti e non vanno usati da soli.
- Icone: **Lucide** (in Figma verranno sostituite le Bootstrap Icons).
- Tema: per ora solo quello del file Figma. I temi per cliente della piattaforma (`data-theme="emerald-green"`, ...) non sono ancora supportati.
- Font: Roboto / Roboto Mono, come negli stili di testo Figma.
- Focus dei campi (Input Text, Textarea, Select, Input Group, Date Picker): bordo `--kp-form-focus-border-color` e alone di 3px attorno al campo (`--kp-form-focus-shadow-color`).
- Focus degli altri controlli (bottoni, checkbox, radio, toggle): anello pieno da 2px staccato di 2px (`--kp-focus-ring-color`).

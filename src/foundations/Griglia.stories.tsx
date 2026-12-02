import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

// Linea guida del DS: griglia e layout. Non è un componente Figma: usa la griglia di Bootstrap (container, row, col),
// già inclusa negli stili della libreria, con gli stessi breakpoint e lo stesso spazio tra le colonne degli stili
// "Grid/*" di Figma. Niente controlli: non ci sono proprietà.

const BREAKPOINTS = [
  { name: 'xs', from: 0, container: 'tutta la larghezza' },
  { name: 'sm', from: 576, container: '540 px' },
  { name: 'md', from: 768, container: '720 px' },
  { name: 'lg', from: 992, container: '960 px' },
  { name: 'xl', from: 1200, container: '1140 px' },
  { name: 'xxl', from: 1400, container: '1320 px' },
];

const DEMO_CSS = `
.demo-col { padding: 8px 0; font-size: 14px; line-height: 1.5; text-align: center; color: var(--bs-primary-text-emphasis); background-color: var(--bs-primary-bg-subtle); border: 1px solid var(--bs-primary-border-subtle); border-radius: 4px; }
.demo-col-alt { color: var(--bs-secondary-text-emphasis); background-color: var(--bs-secondary-bg-subtle); border-color: var(--bs-secondary-border-subtle); }
.demo-frame { outline: 1px dashed var(--bs-border-color); outline-offset: 0; }
.demo-badge { display: inline-block; padding: 4px 8px; margin-bottom: 16px; font-size: 14px; color: var(--bs-body-color); background-color: var(--bs-tertiary-bg); border: 1px solid var(--bs-border-color); border-radius: 6px; }
`;

function useBreakpoint() {
  const read = () => {
    const w = window.innerWidth;
    return [...BREAKPOINTS].reverse().find(b => w >= b.from)!;
  };
  const [bp, setBp] = useState(read);
  useEffect(() => {
    const on = () => setBp(read());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return { bp, width: typeof window === 'undefined' ? 0 : window.innerWidth };
}

function Where() {
  const { bp, width } = useBreakpoint();
  return (
    <div className="demo-badge">
      Ora la finestra è larga <strong>{width} px</strong>: breakpoint <strong>{bp.name}</strong>, contenitore <strong>{bp.container}</strong>. Cambia la larghezza e guarda come cambia.
    </div>
  );
}

const Col = ({ children, alt }: { children: React.ReactNode; alt?: boolean }) => <div className={alt ? 'demo-col demo-col-alt' : 'demo-col'}>{children}</div>;

const meta = {
  title: 'Fondamenti/Griglia e layout',
  parameters: {
    layout: 'padded',
    controls: { disable: true },
    docs: {
      description: {
        component: `
La griglia è una **tabella invisibile di 12 colonne** che serve a mettere i contenuti in ordine nella pagina. Ogni elemento occupa un certo numero di colonne: così le schermate sono allineate tra loro e si adattano da sole a telefono, tablet e computer.

È la griglia di **Bootstrap** ed è uguale agli stili *Grid/…* del file Figma.

### I tre pezzi

| Pezzo | Classe | A cosa serve |
|---|---|---|
| **Contenitore** | \`container\` | Tiene il contenuto al centro della pagina e ne limita la larghezza |
| **Riga** | \`row\` | Raggruppa le colonne su una stessa linea |
| **Colonna** | \`col-*\` | Un blocco di contenuto: il numero dice quante delle 12 parti occupa |

Tra una colonna e l'altra c'è sempre uno spazio di **24 px**.

### Container o fluido?

Il contenitore può essere di due tipi. La differenza è se la larghezza ha un limite.

| | Container (\`container\`) | Fluido (\`container-fluid\`) |
|---|---|---|
| **Larghezza** | Ha un limite e resta al centro | Sempre tutta la larghezza dello schermo |
| **Sugli schermi grandi** | Restano spazi vuoti ai lati | Il contenuto si allarga |
| **Quando** | L'utente **legge o compila**: testi, form, schede, impostazioni | L'utente **lavora su molti dati**: tabelle, calendari, bacheche, pagine con il menu laterale |
| **Pregio** | Righe di testo leggibili e pagina uguale a Figma | Usa tutto lo spazio |
| **Rischio** | Spreca spazio se i dati sono tanti | Su schermi molto larghi gli elementi si stirano |

Si possono mescolare: barra in alto fluida e sezioni di testo in un container. Nel DS il **Calendar** va bene in un contenitore fluido; un **form** di impostazioni in un container.

### Quanto è largo il container

Dipende dalla larghezza dello schermo. Le soglie si chiamano **breakpoint**:

| Schermo da | Breakpoint | Larghezza del container | Stile Figma |
|---|---|---|---|
${BREAKPOINTS.map(b => `| ${b.from} px | \`${b.name}\` | ${b.container} | Grid/Container ${b.name} |`).join('\n')}

Il fluido corrisponde allo stile Figma *Grid/Fluid · 12 col*.

### Come si usa, passo per passo

1. Metti un **\`container\`** attorno alla pagina o a una sezione.
2. Dentro, una **\`row\`**.
3. Dentro la riga, le **colonne**, e per ognuna scrivi quante parti occupa:

\`\`\`html
<div class="container">
  <div class="row">
    <div class="col-6">Metà riga</div>
    <div class="col-6">Metà riga</div>
  </div>
</div>
\`\`\`

Le 12 parti si dividono come vuoi, basta che la somma per riga sia 12: \`col-6\` è metà riga, \`col-4\` un terzo, \`col-3\` un quarto, \`col-12\` tutta la riga. Se la somma supera 12, la colonna che non ci sta va a capo.

**Cambiare con lo schermo.** Si scrive prima la misura per il telefono e poi si aggiunge quella per gli schermi più larghi:

\`\`\`html
<div class="col-12 col-md-6 col-lg-4">…</div>
\`\`\`

Si legge così: *tutta la riga su telefono, metà riga da tablet (md) in su, un terzo da computer (lg) in su*.

**Altre cose utili**

- \`col\` senza numero: le colonne si dividono lo spazio in parti uguali.
- \`g-0\`, \`g-3\` sulla riga: cambiano lo spazio tra le colonne (nessuno, o 16 px; senza niente sono 24 px).
- \`offset-3\`: sposta la colonna a destra di 3 colonne (serve per centrarla).

### Quando NON usarla

Per i campi di un form usa la regola **Comporre un form**. I componenti (Calendar, Card, Tabella…) si adattano da soli alla larghezza della colonna in cui li metti.

Le storie qui sotto mostrano la griglia in azione.
`,
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Le 12 colonne con i 24 px di spazio tra l'una e l'altra. */
export const DodiciColonne: Story = {
  name: 'Dodici colonne',
  render: () => (
    <>
      <style>{DEMO_CSS}</style>
      <Where />
      <div className="container demo-frame">
        <div className="row">
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className="col-1">
              <Col>{i + 1}</Col>
            </div>
          ))}
        </div>
      </div>
    </>
  ),
};

/** Colonne di larghezza diversa: la somma fa sempre 12. */
export const Larghezze: Story = {
  name: 'Larghezze diverse',
  render: () => (
    <>
      <style>{DEMO_CSS}</style>
      <div className="container demo-frame">
        <div className="row g-3 mb-3">
          <div className="col-8"><Col>col-8</Col></div>
          <div className="col-4"><Col alt>col-4</Col></div>
        </div>
        <div className="row g-3 mb-3">
          <div className="col-4"><Col>col-4</Col></div>
          <div className="col-4"><Col alt>col-4</Col></div>
          <div className="col-4"><Col>col-4</Col></div>
        </div>
        <div className="row g-3 mb-3">
          <div className="col"><Col>col</Col></div>
          <div className="col"><Col alt>col</Col></div>
          <div className="col"><Col>col</Col></div>
          <div className="col"><Col alt>col</Col></div>
        </div>
        <div className="row g-3">
          <div className="col-6 offset-3"><Col>col-6 offset-3 (centrata)</Col></div>
        </div>
      </div>
    </>
  ),
};

/** Una colonna su telefono, due su tablet, tre su desktop. */
export const Responsive: Story = {
  name: 'Cambia con lo schermo',
  render: () => (
    <>
      <style>{DEMO_CSS}</style>
      <Where />
      <div className="container demo-frame">
        <div className="row g-4">
          {['Uno', 'Due', 'Tre', 'Quattro', 'Cinque', 'Sei'].map(n => (
            <div key={n} className="col-12 col-md-6 col-lg-4">
              <Col>{n} · col-12 col-md-6 col-lg-4</Col>
            </div>
          ))}
        </div>
      </div>
    </>
  ),
};

/** Lo spazio tra le colonne: nessuno, 16 px o 24 px (predefinito). */
export const Spazi: Story = {
  name: 'Spazio tra le colonne',
  render: () => (
    <>
      <style>{DEMO_CSS}</style>
      <div className="container demo-frame">
        {[
          ['g-0', 'g-0 · nessuno spazio'],
          ['g-3', 'g-3 · 16 px'],
          ['', 'predefinito · 24 px'],
        ].map(([g, label]) => (
          <div key={label} className="mb-3">
            <div className="small text-secondary mb-1">{label}</div>
            <div className={`row ${g}`}>
              {[1, 2, 3].map(i => (
                <div key={i} className="col-4"><Col alt={i === 2}>{i}</Col></div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  ),
};

// Disegno schematico (non è un container vero): uno schermo da 1600 px con il contenuto del container (1320 px) e del fluido
const SCHERMO_CSS = `
.demo-screen { position: relative; height: 56px; margin-bottom: 8px; background-color: var(--bs-tertiary-bg); border: 1px solid var(--bs-border-color); border-radius: 6px; }
.demo-screen__content { position: absolute; top: 8px; bottom: 8px; display: flex; align-items: center; justify-content: center; font-size: 14px; color: var(--bs-primary-text-emphasis); background-color: var(--bs-primary-bg-subtle); border: 1px solid var(--bs-primary-border-subtle); border-radius: 4px; }
`;

/** Lo stesso schermo da 1600 px: il container lascia spazio ai lati, il fluido lo riempie. */
export const ContainerOFluido: Story = {
  name: 'Container o fluido',
  render: () => (
    <>
      <style>{SCHERMO_CSS}</style>
      <p className="small text-secondary mb-1">Schermo da 1600 px · <code>container</code> (1320 px, centrato)</p>
      <div className="demo-screen"><div className="demo-screen__content" style={{ left: '8.75%', right: '8.75%' }}>contenuto 1320 px</div></div>
      <p className="small text-secondary mb-1 mt-3">Schermo da 1600 px · <code>container-fluid</code> (tutta la larghezza)</p>
      <div className="demo-screen"><div className="demo-screen__content" style={{ left: 8, right: 8 }}>contenuto 1600 px</div></div>
    </>
  ),
};

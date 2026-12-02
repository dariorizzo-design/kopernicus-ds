import type { Meta, StoryObj } from '@storybook/react-vite';
import { InputText } from '../InputText/InputText';
import { Select } from '../Select/Select';
import { Textarea } from '../Textarea/Textarea';
import { Button } from '../Button/Button';

const reparti = ['Amministrazione', 'Commerciale', 'Produzione'].map(v => ({ value: v, label: v }));

// Linea guida del DS per comporre un form. Non è un componente Figma: sono classi CSS (src/styles/forms.scss)
// incluse negli stili della libreria. Niente controlli: non ci sono proprietà Figma.
const meta = {
  title: 'Componenti/Form/Linee guida/Comporre un form',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        component: `
Questa pagina non descrive un componente: spiega **come mettere insieme più campi in un form** (Input Text, Select, Textarea, Input Group, Date Picker…) in modo che tutte le schermate abbiano gli stessi spazi.

Le storie qui sotto sono **esempi di form già composti**, uguali a quello che farai tu: ognuna mostra un caso.

| Storia | Cosa ti fa vedere |
|---|---|
| **Una colonna** | Il form di base: campi uno sotto l'altro. È la scelta predefinita |
| **Due colonne** | Campi corti e collegati affiancati (Nome/Cognome, CAP/Città) |
| **Spazi tra i campi** | Gli spazi misurati: 16 px tra un campo e l'altro |
| **Con un errore** | Cosa succede quando un campo ha un messaggio di errore |
| **Mobile** | Su telefono le due colonne tornano una |

### Le regole

1. **16 px tra i campi**, in verticale e in orizzontale (token \`--kp-form-gap\`, in Figma \`form/gap\`).
2. **I campi non hanno margini**: lo spazio lo mette sempre il contenitore \`kp-form-grid\`. Non aggiungere margini ai singoli campi.
3. **La riga d'aiuto c'è solo se ha un testo** (un aiuto o un messaggio di validazione). Quando compare un errore, i campi sotto scendono di 25 px.
4. **Meglio una colonna**: si compila più in fretta e con meno errori.
5. **Due colonne solo per campi corti e collegati**. Ogni colonna è larga almeno 16 rem: se lo spazio non basta (per esempio su telefono) si torna a una colonna da soli. Un campo che deve occupare tutta la riga prende la classe \`kp-form-grid__full\`.
6. **Dentro una Card** il form va nel contenuto, 24 px sotto il testo.

### Come si usa

\`\`\`tsx
// Una colonna
<div className="kp-form-grid">
  <InputText label="Nome e cognome" />
  <InputText label="Email" type="email" />
</div>

// Due colonne: Email occupa tutta la riga
<div className="kp-form-grid kp-form-grid-2">
  <InputText label="Nome" />
  <InputText label="Cognome" />
  <InputText label="Email" className="kp-form-grid__full" />
</div>
\`\`\`
`,
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Il form di base: campi uno sotto l'altro, 16 px tra l'uno e l'altro. È la scelta predefinita. */
export const UnaColonna: Story = {
  name: 'Una colonna',
  render: () => (
    <div className="kp-form-grid" style={{ maxWidth: 400 }}>
      <InputText label="Nome e cognome" placeholder="Mario Rossi" />
      <InputText label="Email" type="email" placeholder="nome@azienda.it" helpText="La useremo solo per le notifiche." />
      <Select label="Reparto" placeholder="Seleziona" options={reparti} />
      <Textarea label="Note" placeholder="Scrivi qui" />
    </div>
  ),
};

/** Due colonne solo per campi corti e collegati; Email occupa tutta la riga. */
export const DueColonne: Story = {
  name: 'Due colonne',
  render: () => (
    <div className="kp-form-grid kp-form-grid-2" style={{ maxWidth: 576 }}>
      <InputText label="Nome" placeholder="Mario" />
      <InputText label="Cognome" placeholder="Rossi" />
      <InputText label="CAP" placeholder="20100" />
      <InputText label="Città" placeholder="Milano" />
      <InputText label="Email" type="email" placeholder="nome@azienda.it" className="kp-form-grid__full" />
    </div>
  ),
};

// Stile solo per questa storia: contorna i campi e colora lo spazio tra l'uno e l'altro
const MISURE_CSS = `
.demo-spazi > * { position: relative; outline: 1px dashed var(--bs-primary); outline-offset: 0; }
.demo-spazi > *:not(:last-child)::after { content: '16 px'; position: absolute; top: 100%; right: 0; left: 0; z-index: 1; display: flex; align-items: center; justify-content: center; height: 16px; font-size: 11px; line-height: 1; color: var(--bs-primary-text-emphasis); pointer-events: none; background-color: var(--bs-primary-bg-subtle); }
`;

/** Gli spazi misurati: i campi sono contornati e la fascia azzurra è lo spazio di 16 px che li separa. */
export const SpaziTraCampi: Story = {
  name: 'Spazi tra i campi',
  render: () => (
    <>
      <style>{MISURE_CSS}</style>
      <div className="kp-form-grid demo-spazi" style={{ maxWidth: 400 }}>
        <InputText label="Nome e cognome" placeholder="Mario Rossi" />
        <InputText label="Email" type="email" placeholder="nome@azienda.it" />
        <Select label="Reparto" placeholder="Seleziona" options={reparti} />
      </div>
    </>
  ),
};

/** Con un errore la riga del messaggio compare e i campi sotto scendono. */
export const ConErrore: Story = {
  name: 'Con un errore',
  render: () => (
    <div className="kp-form-grid" style={{ maxWidth: 400 }}>
      <InputText label="Email" type="email" defaultValue="mario.rossi@" validation="invalid" feedback="Inserisci un indirizzo email valido." />
      <InputText label="Telefono" type="tel" placeholder="+39 ..." />
      <div><Button>Salva</Button></div>
    </div>
  ),
};

/** Su telefono le due colonne tornano una colonna sola. */
export const Mobile: Story = {
  render: () => (
    <div className="kp-form-grid kp-form-grid-2" style={{ width: 343 }}>
      <InputText label="Nome" placeholder="Mario" />
      <InputText label="Cognome" placeholder="Rossi" />
    </div>
  ),
};

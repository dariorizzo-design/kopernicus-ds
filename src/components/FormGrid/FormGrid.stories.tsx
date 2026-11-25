import type { Meta, StoryObj } from '@storybook/react-vite';
import { InputText } from '../InputText/InputText';
import { Select } from '../Select/Select';
import { Textarea } from '../Textarea/Textarea';
import { Button } from '../Button/Button';

const reparti = ['Amministrazione', 'Commerciale', 'Produzione'].map(v => ({ value: v, label: v }));

// Regola del DS per lo spazio tra i campi dei form. Non è un componente Figma: sono classi CSS
// (src/styles/forms.scss) incluse negli stili della libreria. Niente controlli: non ci sono proprietà Figma.
const meta = {
  title: 'Linee guida/Form',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        component:
          'Regola unica per lo spazio tra i campi di un form (Input Text, Select, Textarea, Input Group, Date Picker...).\n\n' +
          '- **16 px tra i campi**, in verticale e in orizzontale (token `--kp-form-gap`, Figma: `form/gap` → `spacer/3`).\n' +
          '- I campi **non hanno margini esterni**: lo spazio lo mette sempre il contenitore `kp-form-grid`.\n' +
          '- La **riga d\'aiuto c\'è solo quando ha un testo** (aiuto o messaggio di validazione): quando compare un errore, i campi sotto scendono di 25 px.\n' +
          '- **Una colonna** è la scelta predefinita: si compila più in fretta e con meno errori.\n' +
          '- **Due colonne** (`kp-form-grid kp-form-grid-2`) solo per campi corti e collegati (Nome/Cognome, CAP/Città). ' +
          'Ogni colonna è larga almeno 16rem: quando lo spazio non basta, per esempio su mobile, si torna a una colonna. ' +
          'Un campo che deve occupare tutta la riga prende la classe `kp-form-grid__full`.\n' +
          '- Dentro una **Card** il form va nel contenuto, 24 px sotto il testo.\n\n' +
          '```tsx\n<div className="kp-form-grid kp-form-grid-2">\n  <InputText label="Nome" />\n  <InputText label="Cognome" />\n  <InputText label="Email" className="kp-form-grid__full" />\n</div>\n```',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Una colonna: la scelta predefinita. */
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

/** Due colonne per campi corti e collegati; Email occupa tutta la riga. */
export const DueColonne: Story = {
  tags: ['!dev'],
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

/** Con un errore la riga del messaggio compare e i campi sotto scendono. */
export const ConErrore: Story = {
  tags: ['!dev'],
  name: 'Con un errore',
  render: () => (
    <div className="kp-form-grid" style={{ maxWidth: 400 }}>
      <InputText label="Email" type="email" defaultValue="mario.rossi@" validation="invalid" feedback="Inserisci un indirizzo email valido." />
      <InputText label="Telefono" type="tel" placeholder="+39 ..." />
      <div><Button>Salva</Button></div>
    </div>
  ),
};

/** Su mobile la griglia a due colonne torna a una colonna. */
export const Mobile: Story = {
  tags: ['!dev'],
  render: () => (
    <div className="kp-form-grid kp-form-grid-2" style={{ width: 343 }}>
      <InputText label="Nome" placeholder="Mario" />
      <InputText label="Cognome" placeholder="Rossi" />
    </div>
  ),
};

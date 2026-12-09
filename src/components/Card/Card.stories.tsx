import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { ArrowRight, Briefcase, CalendarDays, CircleUser, Info, type LucideIcon } from 'lucide-react';
import { Card } from './Card';
import { Button } from '../Button/Button';
import { IconButton } from '../Button/IconButton';
import { InputText } from '../InputText/InputText';
import { devDocs } from '../../storybook/devDocs';

const icons: Record<string, LucideIcon> = { CircleUser, Briefcase, CalendarDays, Info };

interface Args {
  showHeader: boolean;
  title: string;
  showIcon: boolean;
  icon: LucideIcon;
  showSubtitle: boolean;
  subtitle: string;
  showText: boolean;
  text: string;
  showForm: boolean;
  showFooter: boolean;
  showInfoText: boolean;
  infoText: string;
  showIconButton: boolean;
  showButton1: boolean;
  showButton2: boolean;
  showButton3: boolean;
}

/** Form d'esempio di Figma (Show Form): griglia dei form a due colonne, 16 px tra i campi. */
function ExampleForm() {
  return (
    <div className="kp-form-grid kp-form-grid-2">
      <InputText label="Nome" placeholder="Placeholder" />
      <InputText label="Cognome" placeholder="Placeholder" />
      <InputText label="Email" type="email" placeholder="Placeholder" />
      <InputText label="Città" placeholder="Placeholder" />
    </div>
  );
}

/** Card con i controlli di Figma. */
function View(a: Args) {
  const footer = a.showFooter;
  const actions = footer && (a.showIconButton || a.showButton1 || a.showButton2 || a.showButton3) && (
    <>
      {a.showIconButton && <IconButton icon={ArrowRight} label="Apri" color="secondary" variant="subtle" />}
      {a.showButton1 && <Button color="secondary" variant="subtle">Annulla</Button>}
      {a.showButton2 && <Button>Conferma</Button>}
      {a.showButton3 && <Button color="danger">Elimina</Button>}
    </>
  );
  return (
    <Card
      title={a.showHeader ? a.title : undefined}
      icon={a.showHeader && a.showIcon ? a.icon : undefined}
      subtitle={a.showSubtitle ? a.subtitle : undefined}
      text={a.showText ? a.text : undefined}
      infoText={footer && a.showInfoText ? a.infoText : undefined}
      actions={actions || undefined}
    >
      {a.showForm && <ExampleForm />}
    </Card>
  );
}

const header = { category: 'Card Header' };
const footer = { category: 'Card Footer' };

// Pannello Controls: proprietà di Figma con i nomi comuni del DS, nell'ordine di Figma.
// Le proprietà di Card Header e Card Footer sono nei gruppi con il loro nome.
const meta = {
  title: 'Componenti/Dati e contenuti/Card',
  args: {
    showHeader: true,
    title: 'Card title',
    showIcon: false,
    icon: CircleUser,
    showSubtitle: false,
    subtitle: 'Card subtitle',
    showText: true,
    text: 'Some quick example text to build on the card and make up the bulk of the card\'s content.',
    showForm: true,
    showFooter: true,
    showInfoText: true,
    infoText: 'Informative text',
    showIconButton: false,
    showButton1: true,
    showButton2: true,
    showButton3: false,
  },
  argTypes: {
    showHeader: { name: 'Show Header', description: 'Intestazione con titolo (e icona).', control: 'boolean' },
    title: { name: 'Title', description: 'Titolo della card.', control: 'text', table: header },
    showIcon: { name: 'Show Icon', description: 'Icona prima del titolo, 16 px.', control: 'boolean', table: header },
    icon: { name: 'Icon', description: 'Icona Lucide (con Show Icon acceso).', options: Object.keys(icons), mapping: icons, control: { type: 'select' }, table: header },
    showSubtitle: { name: 'Show Subtitle', description: 'Sottotitolo sopra il testo.', control: 'boolean' },
    subtitle: { name: 'Subtitle', description: 'Testo del sottotitolo.', control: 'text' },
    showText: { name: 'Show Text', description: 'Testo del contenuto.', control: 'boolean' },
    text: { name: 'Text', description: 'Testo del contenuto.', control: 'text' },
    showForm: { name: 'Show Form', description: 'Form d\'esempio sotto il testo (nel codice: qualsiasi contenuto in `children`).', control: 'boolean' },
    showFooter: { name: 'Show Footer', description: 'Piede con testo informativo e bottoni.', control: 'boolean' },
    showInfoText: { name: 'Show Info text', description: 'Testo informativo a sinistra.', control: 'boolean', table: footer },
    infoText: { name: 'Info text', description: 'Testo informativo.', control: 'text', table: footer },
    showIconButton: { name: 'Show Icon button', description: 'Icon Button prima dei bottoni.', control: 'boolean', table: footer },
    showButton1: { name: 'Show Button 1', description: 'Bottone secondario subtle ("Annulla"), come nel piede della Modal.', control: 'boolean', table: footer },
    showButton2: { name: 'Show Button 2', description: 'Bottone primary pieno ("Conferma").', control: 'boolean', table: footer },
    showButton3: { name: 'Show Button 3', description: 'Bottone danger pieno.', control: 'boolean', table: footer },
  },
  render: args => (
    <div style={{ width: 576, maxWidth: '100%' }}>
      <View {...args} />
    </div>
  ),
  parameters: {
    devDocs: devDocs(
      [
        ['title, icon', 'Intestazione (Card Header: Title, Show Icon + Icon). Senza titolo né icona l\'intestazione non si mostra (Show Header spento).'],
        ['subtitle, text', 'Sottotitolo e testo del contenuto (Show Subtitle, Show Text). Si mostrano solo se hanno un valore.'],
        ['children', 'Altro contenuto sotto il testo, a 24 px (Show Form): un form, una tabella, una lista...'],
        ['infoText, actions', 'Piede (Card Footer): testo informativo a sinistra e bottoni a destra (`IconButton` e fino a 3 `Button`). Senza tutti e due il piede non si mostra (Show Footer spento).'],
        ['tone', '`neutral` (predefinito, sfondo bianco) o `primary`: azzurro tenue, per mettere una card in evidenza (es. "Oggi").'],
        ['actionsAlign', 'Posizione dei bottoni nel piede: `end` (a destra, come nella Modal, predefinito) o `start` (a sinistra, prima del testo informativo).'],
        ['headerAction', 'Elemento a destra del titolo, es. un `Badge` ("2 nuove") o una data.'],
        ['titleAs', 'Tag del titolo secondo la gerarchia della pagina (predefinito `h3`); l\'aspetto non cambia.'],
        ['className, ...', 'Classe CSS in più e gli altri attributi di `<div>`.'],
      ],
      `<Card
  title="Dati personali"
  icon={CircleUser}
  text="Controlla i dati prima di inviare la richiesta."
  infoText="Ultima modifica: 12/10/2026"
  actions={(
    <>
      <Button color="secondary" variant="subtle" onClick={annulla}>Annulla</Button>
      <Button onClick={salva}>Salva</Button>
    </>
  )}
>
  <InputText label="Nome" />
</Card>`,
    ),
    docs: {
      description: {
        component:
          'Contenitore di un gruppo di contenuti (Figma: **Card**, con **Card Header** e **Card Footer**), costruito su `.card` di Bootstrap 5.3. ' +
          'Intestazione con icona e titolo, contenuto con sottotitolo, testo e altro contenuto (es. un form), piede con testo informativo e bottoni: ogni parte si mostra solo se ha qualcosa da mostrare. ' +
          'La card è larga quanto il suo contenitore (in Figma ha un minimo di 576 px; qui no, così su mobile non esce dallo schermo). ' +
          'Le Tabs nell\'intestazione (Show Tabs in Figma) arriveranno con il componente Tabs. ' +
          'Proprietà allineate al componente Figma (Show Header, Show Subtitle, Show Text, Show Form, Show Footer e quelle di Card Header e Card Footer).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Card azzurra con il bottone a sinistra nel piede, come "Oggi" nella Dashboard. */
export const InEvidenza: Story = {
  tags: ['!dev'],
  name: 'In evidenza (primary)',
  render: () => (
    <div style={{ width: 340, maxWidth: '100%' }}>
      <Card tone="primary" icon={CalendarDays} title="Oggi" text="Giovedì 26 novembre · Da giustificare" actions={<Button iconRight={ArrowRight}>Giustifica oggi</Button>} actionsAlign="start" />
    </div>
  ),
};

/** Intestazione con icona, sottotitolo e tutti i bottoni del piede. */
export const Completa: Story = {
  tags: ['!dev'],
  args: { showIcon: true, showSubtitle: true, showIconButton: true, showButton3: true },
};

/** Solo testo, senza intestazione né piede. */
export const SoloTesto: Story = {
  tags: ['!dev'],
  name: 'Solo testo',
  args: { showHeader: false, showForm: false, showFooter: false },
};

/** Su mobile la card prende la larghezza dello schermo e il form va in colonna. */
export const Mobile: Story = {
  tags: ['!dev'],
  render: args => (
    <div style={{ width: 343 }}>
      <View {...args} />
    </div>
  ),
};

// ——— Test (non compaiono nell'elenco né nella pagina Docs) ———

export const TestStruttura: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · titolo, campi e bottoni raggiungibili',
  args: { showIcon: true, showIconButton: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 3, name: 'Card title' })).toBeVisible();
    await expect(canvas.getByRole('textbox', { name: 'Nome' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Apri' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Annulla' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Conferma' })).toBeVisible();
  },
};

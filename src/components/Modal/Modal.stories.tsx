import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { Modal, type ModalSize, type ModalType } from './Modal';
import { devDocs, hideFromControls } from '../../storybook/devDocs';

const TYPES: ModalType[] = ['default', 'delete'];
const SIZES: ModalSize[] = ['sm', 'md', 'lg', 'xl'];
const DELETE_TEXT = { title: 'Elimina elemento', bodyText: 'Sei sicuro di voler eliminare questo elemento?' };

interface Args {
  type: ModalType;
  size: ModalSize;
  showHeader: boolean;
  title: string;
  showCloseButton: boolean;
  showBody: boolean;
  bodyText: string;
  showFooter: boolean;
  onClose?: () => void;
  onConfirm?: () => void;
}

/** Anteprima del pannello dentro la pagina, con i controlli di Figma. */
function Preview({ bodyText, ...props }: Args) {
  return (
    <Modal {...props} open inline onClose={props.onClose ?? (() => {})}>
      {bodyText}
    </Modal>
  );
}

/** Bottone che apre il Modal vero (sopra la pagina, con lo sfondo). */
function Trigger({ label = 'Apri il Modal', bodyText, onClose, onConfirm, ...props }: Args & { label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button color="secondary" variant="outline" onClick={() => setOpen(true)}>{label}</Button>
      <Modal
        {...props}
        open={open}
        onClose={() => { onClose?.(); setOpen(false); }}
        onConfirm={() => { onConfirm?.(); setOpen(false); }}
      >
        {bodyText}
      </Modal>
    </>
  );
}

// Pannello Controls: proprietà di Figma con i nomi comuni del DS, nell'ordine di Figma.
const meta = {
  title: 'Componenti/Feedback/Modal',
  args: {
    type: 'default',
    size: 'md',
    showHeader: true,
    title: 'Modal title',
    showCloseButton: true,
    showBody: true,
    bodyText: 'Modal body text goes here.',
    showFooter: true,
    onClose: fn(),
    onConfirm: fn(),
  },
  argTypes: {
    type: { name: 'Type', description: 'Tipo: `delete` ha il bottone di conferma rosso "Elimina".', control: { type: 'select' }, options: TYPES },
    size: { name: 'Size', description: 'Larghezza: sm 320, md 500, lg 800, xl 1140 px.', control: { type: 'select' }, options: SIZES },
    showHeader: { name: 'Show Header', description: 'Intestazione con titolo e X.', control: 'boolean' },
    title: { name: 'Title', description: 'Titolo nell\'intestazione.', control: 'text' },
    showCloseButton: { name: 'Show Close button', description: 'X di chiusura nell\'intestazione.', control: 'boolean' },
    showBody: { name: 'Show Body', description: 'Corpo del Modal.', control: 'boolean' },
    bodyText: { name: 'Body text', description: 'Testo del corpo.', control: 'text' },
    showFooter: { name: 'Show Footer', description: 'Piede con Annulla e il bottone di conferma.', control: 'boolean' },
    ...hideFromControls('onClose', 'onConfirm'),
  },
  render: args => (
    <div className="d-flex flex-column align-items-start gap-3">
      <Preview {...args} />
      <Trigger {...args} />
    </div>
  ),
  parameters: {
    // A tutta larghezza: le anteprime più larghe della pagina (lg, xl) si stringono invece di uscire dai bordi
    layout: 'padded',
    devDocs: devDocs(
      [
        ['open, onClose', 'Il Modal è controllato: `open` lo apre, `onClose` è chiamata da X, Annulla, Esc e click sullo sfondo. La pagina chiude il Modal mettendo `open` a false.'],
        ['children', 'Il contenuto del corpo (Body text). Può essere anche un form o altri componenti.'],
        ['onConfirm', 'Chiamata dal bottone di conferma ("Salva", con `type="delete"` "Elimina").'],
        ['confirmLabel, cancelLabel', 'Testi dei due bottoni del piede (predefiniti "Salva" / "Elimina" e "Annulla").'],
        ['footer', 'Piede personalizzato al posto di Annulla + conferma: al massimo 3 bottoni, allineati a destra.'],
        ['closeOnBackdrop', 'Se false il click sullo sfondo non chiude il Modal (es. form con dati non salvati). Predefinito true.'],
        ['closeLabel', 'Nome della X per gli screen reader (predefinito "Chiudi").'],
        ['inline', 'Mostra il pannello dentro la pagina, senza sfondo: serve per anteprime e documentazione, non nelle pagine.'],
        ['className, ...', 'Classe CSS in più e gli altri attributi di `<dialog>`.'],
      ],
      `const [aperto, setAperto] = useState(false);

<Button onClick={() => setAperto(true)}>Elimina</Button>
<Modal
  type="delete"
  title="Elimina elemento"
  open={aperto}
  onClose={() => setAperto(false)}
  onConfirm={() => { elimina(); setAperto(false); }}
>
  Sei sicuro di voler eliminare questo elemento?
</Modal>`,
    ),
    docs: {
      description: {
        component:
          'Finestra di dialogo sopra la pagina (Figma: **Modal**, con **Modal Header**, **Modal Footer** e **Modal Backdrop**), nello stile del modal di Bootstrap 5.3. ' +
          'Usa il `<dialog>` del browser: il focus resta nel Modal, la pagina sotto non si può usare né scorrere, Esc e il click sullo sfondo lo chiudono, ' +
          'e alla chiusura il focus torna al bottone che lo aveva aperto. Con `type="delete"` il focus parte da Annulla e gli screen reader lo annunciano come richiesta di conferma. ' +
          'Il contenuto lungo scorre dentro il corpo; sotto i 576 px il Modal prende la larghezza dello schermo. ' +
          'Qui sopra il pannello è mostrato dentro la pagina; il bottone apre il Modal vero. ' +
          'Proprietà allineate al componente Figma (Type, Size, Show Header, Title, Show Close button, Show Body, Body text, Show Footer).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Le quattro larghezze di Figma (qui si stringono alla larghezza della pagina se non ci stanno). */
export const Taglie: Story = {
  tags: ['!dev'],
  render: args => (
    <div className="d-flex flex-column align-items-start gap-4">
      {SIZES.map(size => (
        <Preview key={size} {...args} size={size} title={`Size ${size}`} />
      ))}
    </div>
  ),
};

/** Default e delete, come nella pagina Figma. */
export const Tipi: Story = {
  tags: ['!dev'],
  render: args => (
    <div className="d-flex flex-wrap align-items-start gap-4">
      <Preview {...args} type="default" />
      <Preview {...args} type="delete" {...DELETE_TEXT} />
    </div>
  ),
};

/** Il Modal vero sopra la pagina: prova Tab, Esc e il click sullo sfondo. */
export const Prova: Story = {
  tags: ['!dev'],
  name: 'Prova il Modal',
  render: args => (
    <div className="d-flex flex-wrap gap-2">
      <Trigger {...args} type="default" label="Apri Modal default" />
      <Trigger {...args} type="delete" {...DELETE_TEXT} label="Apri Modal delete" />
    </div>
  ),
};

/** Contenuto lungo: intestazione e piede restano fermi, scorre solo il corpo. */
export const ContenutoLungo: Story = {
  tags: ['!dev'],
  name: 'Contenuto lungo',
  args: {
    title: 'Regolamento ferie',
    bodyText: Array.from({ length: 20 }, (_, i) => `${i + 1}. Le richieste di ferie vanno inviate almeno due settimane prima e approvate dal responsabile.`).join(' '),
  },
  render: args => <Trigger {...args} label="Apri Modal con testo lungo" />,
};

// ——— Test (non compaiono nell'elenco né nella pagina Docs) ———

const closeSpy = fn();
const confirmSpy = fn();

export const TestTastiera: Story = {
  tags: ['!dev', '!autodocs'],
  // Esc con la tastiera vera è in Modal.test.tsx: qui la tastiera simulata non fa scattare la chiusura del <dialog>
  name: 'Test · apertura, focus intrappolato e ritorno del focus',
  args: { onClose: closeSpy },
  render: args => <Trigger {...args} />,
  play: async ({ canvas, step }) => {
    const trigger = canvas.getByRole('button', { name: 'Apri il Modal' });
    await step('Il bottone apre il Modal, con il titolo come nome', async () => {
      await userEvent.click(trigger);
      const dialog = await canvas.findByRole('dialog', { name: 'Modal title' });
      await expect(dialog).toBeVisible();
      await expect(dialog).toContainElement(document.activeElement as HTMLElement);
    });
    await step('Tab gira solo dentro il Modal', async () => {
      const dialog = canvas.getByRole('dialog');
      for (let i = 0; i < 5; i++) {
        await userEvent.tab();
        await expect(dialog).toContainElement(document.activeElement as HTMLElement);
      }
    });
    await step('La X chiude il Modal e il focus torna al bottone', async () => {
      await userEvent.click(within(canvas.getByRole('dialog')).getByRole('button', { name: 'Chiudi' }));
      await waitFor(() => expect(canvas.queryByRole('dialog')).toBeNull());
      await expect(closeSpy).toHaveBeenCalled();
      await expect(trigger).toHaveFocus();
    });
  },
};

export const TestEliminazione: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · delete: alertdialog, focus su Annulla, Elimina conferma',
  args: { type: 'delete', ...DELETE_TEXT, onConfirm: confirmSpy },
  render: args => <Trigger {...args} />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Apri il Modal' }));
    const dialog = await canvas.findByRole('alertdialog', { name: 'Elimina elemento' });
    await expect(dialog).toHaveAccessibleDescription('Sei sicuro di voler eliminare questo elemento?');
    const modal = within(dialog);
    await expect(modal.getByRole('button', { name: 'Annulla' })).toHaveFocus();
    await userEvent.click(modal.getByRole('button', { name: 'Elimina' }));
    await expect(confirmSpy).toHaveBeenCalledOnce();
    await waitFor(() => expect(canvas.queryByRole('alertdialog')).toBeNull());
  },
};

export const TestChiusura: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · chiusura con X, Annulla e sfondo',
  render: args => <Trigger {...args} />,
  play: async ({ canvas }) => {
    const open = async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Apri il Modal' }));
      return within(await canvas.findByRole('dialog'));
    };
    await userEvent.click((await open()).getByRole('button', { name: 'Chiudi' }));
    await waitFor(() => expect(canvas.queryByRole('dialog')).toBeNull());
    await userEvent.click((await open()).getByRole('button', { name: 'Annulla' }));
    await waitFor(() => expect(canvas.queryByRole('dialog')).toBeNull());
    await open();
    await userEvent.pointer({ keys: '[MouseLeft]', coords: { clientX: 5, clientY: 5 }, target: canvas.getByRole('dialog') });
    await waitFor(() => expect(canvas.queryByRole('dialog')).toBeNull());
  },
};

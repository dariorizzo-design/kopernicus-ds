import type { Meta, StoryObj } from '@storybook/react-vite';
import { CalendarCheck } from 'lucide-react';
import { fn } from 'storybook/test';
import { devDocs } from '../../storybook/devDocs';
import { SelectionBar } from './SelectionBar';

interface Args { appearance: 'default' | 'inverted'; count: number; actionLabel: string; cancelLabel: string; onAction: () => void; onCancel: () => void }

const meta = {
  title: 'Componenti/Azioni/Selection Bar',
  args: { appearance: 'default', count: 3, actionLabel: 'Applica', cancelLabel: 'Annulla selezione', onAction: fn(), onCancel: fn() },
  argTypes: {
    appearance: { name: 'Appearance', description: 'Chiara (default) o invertita: scura con testo chiaro, per farla risaltare sopra contenuti chiari.', control: { type: 'select' }, options: ['default', 'inverted'] },
    count: { name: 'Count', description: 'Elementi selezionati. Con 0 la barra non compare.', control: { type: 'number', min: 0 } },
    actionLabel: { name: 'Action', description: 'Testo dell\'azione principale (il Button).', control: 'text' },
    cancelLabel: { name: 'Cancel', control: 'text' },
    onAction: { table: { disable: true } },
    onCancel: { table: { disable: true } },
  },
  decorators: [Story => <div style={{ padding: 24 }}><Story /></div>],
  parameters: {
    devDocs: devDocs(
      [
        ['appearance', '`default` (chiara) oppure `inverted`: fondo scuro e testo chiaro, in Dark mode il contrario. Il bottone dell\'azione resta primary.'],
        ['count', 'Numero di elementi selezionati: "1 elemento selezionato", "3 elementi selezionati". Con 0 la barra non compare.'],
        ['label', 'Testo del conteggio al posto di quello predefinito.'],
        ['actionLabel, actionIcon', 'Testo (predefinito "Applica") e icona Lucide dell\'azione principale.'],
        ['cancelLabel', 'Testo del bottone che annulla la selezione (predefinito "Annulla selezione").'],
        ['onAction', 'Chiamata al click sull\'azione principale.'],
        ['onCancel', 'Chiamata al click su "Annulla selezione" e premendo Esc (se nessun altro elemento ha già gestito il tasto).'],
        ['className, ...', 'Gli altri attributi del `<div>`. La barra non si posiziona da sola: per tenerla fissa in basso usa `position: fixed` o un contenitore.'],
      ],
      `{selected.length > 0 && (
  <SelectionBar
    count={selected.length}
    actionLabel="Giustifica"
    onAction={justify}
    onCancel={() => setSelected([])}
  />
)}`,
    ),
    docs: { description: { component: 'Barra delle azioni di gruppo (Figma: **Selection Bar**), da mostrare quando uno o più elementi sono selezionati: giorni del calendario presenze, righe di una tabella, voci di un elenco. Conteggio a sinistra, bottone secondario "Annulla selezione" (anche con il tasto Esc) e azione principale, che è un Button primary sm: cambia testo e icona. Quando compare sale di 10 px e si schiarisce in 180 ms (non con "riduci movimento"). L\'annuncio per gli screen reader avviene quando cambia il conteggio.' } },
  },
  render: a => <SelectionBar appearance={a.appearance} count={a.count} actionLabel={a.actionLabel} cancelLabel={a.cancelLabel} onAction={a.onAction} onCancel={a.onCancel} />,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Un solo elemento e un'azione con icona. */
export const ConIcona: Story = {
  tags: ['!dev'],
  args: { count: 1, actionLabel: 'Giustifica' },
  render: a => <SelectionBar count={a.count} actionLabel={a.actionLabel} actionIcon={CalendarCheck} onAction={a.onAction} onCancel={a.onCancel} />,
};

/** Invertita: fondo scuro e testo chiaro, per farla risaltare sopra le tessere chiare di un calendario. */
export const Invertita: Story = {
  tags: ['!dev'],
  args: { appearance: 'inverted', count: 1, actionLabel: 'Giustifica' },
  render: a => <SelectionBar appearance={a.appearance} count={a.count} actionLabel={a.actionLabel} actionIcon={CalendarCheck} onAction={a.onAction} onCancel={a.onCancel} />,
};

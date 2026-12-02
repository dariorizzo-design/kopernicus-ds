import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { devDocs } from '../../storybook/devDocs';
import { AgendaItem, type AgendaItemColor } from './AgendaItem';

const COLORS: AgendaItemColor[] = ['blue', 'green', 'yellow', 'red', 'purple', 'teal', 'orange', 'pink'];

interface Args { color: AgendaItemColor; start: string; end: string; title: string; subtitle: string; onClick: () => void }

const meta = {
  title: 'Componenti/Calendario/Agenda Item',
  args: { color: 'blue', start: '09:30', end: '10:30', title: 'Riunione di team', subtitle: 'Sala conferenze', onClick: fn() },
  argTypes: {
    color: { name: 'Color', control: { type: 'select' }, options: COLORS },
    start: { name: 'Start', control: 'text' },
    end: { name: 'End', control: 'text' },
    title: { name: 'Title', control: 'text' },
    subtitle: { name: 'Subtitle', control: 'text' },
    onClick: { table: { disable: true } },
  },
  decorators: [Story => <div style={{ width: 320 }}><Story /></div>],
  parameters: {
    devDocs: devDocs(
      [
        ['start, end', 'Ora di inizio e di fine "HH:mm". Senza `start` la colonna dell\'orario resta vuota (evento di tutto il giorno).'],
        ['title, subtitle', 'Titolo e sottotitolo, per esempio il luogo.'],
        ['color', 'Colore della barra: blue (predefinito), green, yellow, red, purple, teal, orange o pink.'],
        ['onClick', 'Chiamata al click sulla riga, di solito per aprire il dettaglio dell\'evento.'],
        ['className, ...', 'Gli altri attributi del `<button>`.'],
      ],
      `<AgendaItem start="09:30" end="10:30" title="Standup" subtitle="Sala Rossa" color="blue" onClick={openEvent} />`,
    ),
    docs: { description: { component: 'Riga di un evento nell\'agenda (Figma: **Agenda Item**), usata dalla vista Agenda del Calendar nella versione mobile: orario di inizio e di fine a sinistra, barra verticale colorata, poi titolo e sottotitolo. In hover ha lo sfondo grigio chiaro. Proprietà allineate al componente Figma (Color, Start, End, Title, Subtitle).' } },
  },
  render: a => <AgendaItem color={a.color} start={a.start || undefined} end={a.end || undefined} title={a.title} subtitle={a.subtitle || undefined} onClick={a.onClick} />,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Gli 8 colori della barra. */
export const Colori: Story = {
  tags: ['!dev'],
  render: () => (
    <div style={{ display: 'grid', gap: 4 }}>
      {COLORS.map(c => <AgendaItem key={c} color={c} start="09:30" end="10:30" title={c} subtitle="Sottotitolo" />)}
    </div>
  ),
};

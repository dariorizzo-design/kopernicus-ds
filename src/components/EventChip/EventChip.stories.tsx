import type { Meta, StoryObj } from '@storybook/react-vite';
import { devDocs } from '../../storybook/devDocs';
import { fn } from 'storybook/test';
import { Palmtree } from 'lucide-react';
import { EventChip, type EventChipKind, type EventColor } from './EventChip';

const COLORS: EventColor[] = ['blue', 'green', 'yellow', 'red', 'purple', 'teal'];
const KINDS: EventChipKind[] = ['dot', 'block', 'all-day'];

interface Args {
  kind: EventChipKind; color: EventColor; title: string; time: string; subtitle: string;
  showDot: boolean; showIcon: boolean; showTime: boolean; showSubtitle: boolean; onClick: () => void;
}

const meta = {
  title: 'Componenti/Calendario/Event Chip',
  args: { kind: 'dot', color: 'blue', title: 'Riunione di team', time: '09:00', subtitle: 'Sala conferenze', showDot: true, showIcon: false, showTime: true, showSubtitle: false, onClick: fn() },
  argTypes: {
    kind: { name: 'Type', description: 'Dot (riga con pallino), block (sfondo tenue, orario sotto) o all-day (fondo pieno).', control: { type: 'inline-radio' }, options: KINDS },
    color: { name: 'Color', control: { type: 'select' }, options: COLORS },
    title: { name: 'Label text', control: 'text' },
    time: { name: 'Time', control: 'text' },
    subtitle: { name: 'Subtitle', control: 'text' },
    showDot: { name: 'Show Dot', control: 'boolean', if: { arg: 'kind', eq: 'dot' } },
    showIcon: { name: 'Show Icon', control: 'boolean' },
    showTime: { name: 'Show Time', control: 'boolean', if: { arg: 'kind', neq: 'all-day' } },
    showSubtitle: { name: 'Show Subtitle', control: 'boolean', if: { arg: 'kind', neq: 'all-day' } },
    onClick: { table: { disable: true } },
  },
  decorators: [Story => <div style={{ width: 240 }}><Story /></div>],
  parameters: {
    devDocs: devDocs(
      [
        ['kind', 'Tipo (Figma: Type): `dot` (predefinito), `block` o `all-day`.'],
        ['title, time, subtitle', 'Titolo, orario (prima del titolo nel dot, sotto nel block; non compare nell\'all-day) e sottotitolo, per esempio il luogo.'],
        ['color', 'Colore dell\'evento: blue (predefinito), green, yellow, red, purple o teal.'],
        ['icon, showDot', 'Icona Lucide prima del testo e pallino del tipo dot (predefinito `true`).'],
        ['onClick', 'Chiamata al click sul chip, di solito per aprire il dettaglio dell\'evento.'],
        ['type, className, ...', 'Il chip è un `<button>`: accetta gli stessi attributi (`type` è `button` di default).'],
      ],
      `<EventChip kind="block" title="Riunione di team" time="09:00" color="blue" onClick={openEvent} />`,
    ),
    docs: { description: { component: 'Evento del calendario (Figma: **Event Chip**), in tre tipi. **Dot**: riga di testo con pallino colorato, orario e titolo, senza sfondo (hover: sfondo grigio chiaro), per il mese. **Block**: sfondo tenue con barra colorata a sinistra e il titolo con l\'orario sotto (hover: bordo del colore), per le viste giorno e settimana. **All-day**: barra a fondo pieno per gli eventi di tutto il giorno (hover: colore più scuro). Sei colori: blue, green, yellow, red, purple, teal. Sul giallo e sul teal il fondo pieno usa il testo scuro per avere abbastanza contrasto. Proprietà allineate al componente Figma (Type, Color, Show Dot, Show Icon, Show Time, Show Subtitle).' } },
  },
  render: a => (
    <EventChip
      kind={a.kind}
      color={a.color}
      title={a.title}
      time={a.showTime && a.kind !== 'all-day' ? a.time : undefined}
      subtitle={a.showSubtitle && a.kind !== 'all-day' ? a.subtitle : undefined}
      showDot={a.showDot}
      icon={a.showIcon ? Palmtree : undefined}
      onClick={a.onClick}
    />
  ),
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** I tre tipi, nello stato normale e con l'hover forzato, per ogni colore. */
export const Tipi: Story = {
  tags: ['!dev'],
  decorators: [],
  parameters: { pseudo: { hover: ['.is-hover'] } },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${COLORS.length}, 160px)`, gap: 12, alignItems: 'start' }}>
      {KINDS.flatMap(kind =>
        (['default', 'hover'] as const).flatMap(state =>
          COLORS.map(c => (
            <EventChip
              key={`${kind}-${state}-${c}`}
              kind={kind}
              color={c}
              className={state === 'hover' ? 'is-hover' : undefined}
              title="Riunione di team"
              time={kind === 'all-day' ? undefined : '09:00'}
            />
          )),
        ),
      )}
    </div>
  ),
};

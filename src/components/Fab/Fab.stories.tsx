import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { devDocs } from '../../storybook/devDocs';
import { Fab, type FabType } from './Fab';

interface Args { kind: FabType; label: string; showNotification: boolean; notification: number; onClick: () => void }

const meta = {
  title: 'Componenti/Azioni/FAB',
  args: { kind: 'icon', label: 'Giustifica', showNotification: false, notification: 2, onClick: fn() },
  argTypes: {
    kind: { name: 'Type', control: { type: 'inline-radio' }, options: ['icon', 'extended'] satisfies FabType[] },
    label: { name: 'Label', description: 'Testo del tipo extended; nel tipo icon è il nome accessibile.', control: 'text' },
    showNotification: { name: 'Show Notification', control: 'boolean' },
    notification: { name: 'Notification', control: { type: 'number', min: 0 }, if: { arg: 'showNotification' } },
    onClick: { table: { disable: true } },
  },
  decorators: [Story => <div style={{ padding: 24 }}><Story /></div>],
  parameters: {
    devDocs: devDocs(
      [
        ['kind', 'Tipo (Figma: Type): `icon` (predefinito, tondo) o `extended` (con testo).'],
        ['label', 'Testo del tipo extended; nel tipo icon è il nome accessibile, obbligatorio.'],
        ['icon', 'Icona Lucide (predefinita `Plus` per icon, `CalendarCheck` per extended).'],
        ['notification, notificationLabel', 'Badge di notifica (numero o `\'dot\'`) e testo per gli screen reader.'],
        ['className, ...', 'Il FAB è un `<button>`: accetta gli stessi attributi. Non si posiziona da solo: usa `position: fixed` in basso a destra.'],
      ],
      `<Fab kind="extended" label="Giustifica" notification={2} onClick={openJustify} />`,
    ),
    docs: { description: { component: 'Bottone d\'azione flottante (Figma: **FAB**) per l\'azione principale di una schermata mobile, per esempio "Giustifica". Due tipi: **icon** (tondo 56 px con la sola icona) ed **extended** (alto 48 px con icona e testo); fondo primary e ombra; badge di notifica sull\'angolo in alto a destra.' } },
  },
  render: a => <Fab kind={a.kind} label={a.label} notification={a.showNotification ? a.notification : undefined} onClick={a.onClick} />,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** I due tipi, con e senza badge di notifica. */
export const Tipi: Story = {
  tags: ['!dev'],
  render: () => (
    <div style={{ display: 'flex', gap: 32, alignItems: 'center', padding: 8 }}>
      <Fab label="Aggiungi" />
      <Fab label="Giustifica" notification={2} />
      <Fab kind="extended" label="Giustifica" />
      <Fab kind="extended" label="Giustifica" notification={2} />
    </div>
  ),
};

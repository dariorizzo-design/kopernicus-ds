import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Bell, Mail } from 'lucide-react';
import { NotificationBadge, type NotificationBadgeType } from './NotificationBadge';
import { Button } from '../Button/Button';
import { IconButton } from '../Button/IconButton';
import { devDocs } from '../../storybook/devDocs';

interface Args {
  count: number;
  type: NotificationBadgeType;
}

// Pannello Controls: proprietà di Figma con i nomi comuni del DS (Count text → Count, Badge type → Type).
const meta = {
  title: 'Componenti/Dati e contenuti/Notification Badge',
  args: {
    count: 4,
    type: 'number',
  },
  argTypes: {
    count: { name: 'Count', description: 'Numero mostrato (con Type = number). Con 0 il badge non si mostra; oltre 99 diventa "99+".', control: { type: 'number', min: 0 } },
    type: { name: 'Type', description: 'Numero o pallino senza numero.', control: { type: 'select' }, options: ['number', 'dot'] },
  },
  render: ({ count, type }) => <NotificationBadge count={count} type={type} />,
  parameters: {
    devDocs: devDocs(
      [
        ['label', 'Testo letto dagli screen reader dopo il numero (predefinito "nuove") o al posto del pallino (predefinito "nuove notifiche").'],
        ['className, ...', 'Classe CSS in più e gli altri attributi di `<span>`.'],
        ['notificationText(type, count, label)', 'Funzione che restituisce il testo letto dagli screen reader (es. "4 nuove"): serve per il nome dei bottoni con sola icona.'],
        ['Button / Icon Button', 'Hanno già il badge sull\'angolo in alto a destra: `notification={4}` oppure `notification="dot"`.'],
      ],
      `<NotificationBadge count={messaggi.length} />
<NotificationBadge type="dot" label="nuovi messaggi" />

<IconButton icon={Bell} label="Notifiche" notification={4} />`,
    ),
    docs: {
      description: {
        component:
          'Numero di novità in una pillola rossa, o pallino senza numero (Figma: **Notification Badge**). ' +
          'Da solo sta in linea con il testo; su Button e Icon Button si mette sull\'angolo in alto a destra con la prop `notification`. ' +
          'Per gli screen reader al numero segue un testo ("4 nuove"). Proprietà allineate al componente Figma (Count, Type).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Numero, numero oltre 99 e pallino. */
export const Tipi: Story = {
  tags: ['!dev'],
  render: () => (
    <div className="d-flex align-items-center gap-3">
      <NotificationBadge count={4} />
      <NotificationBadge count={27} />
      <NotificationBadge count={120} />
      <NotificationBadge type="dot" />
    </div>
  ),
};

/** Sui bottoni il badge sta sull'angolo in alto a destra, come in Figma. */
export const SuiBottoni: Story = {
  tags: ['!dev'],
  name: 'Sui bottoni',
  render: () => (
    <div className="d-flex align-items-center gap-4">
      <Button variant="outline" color="secondary" notification={3}>Value 1</Button>
      <Button variant="outline" color="secondary" notification="dot">Value 2</Button>
      <IconButton icon={Bell} label="Notifiche" variant="outline" color="secondary" notification={12} />
      <IconButton icon={Mail} label="Messaggi" variant="outline" color="secondary" notification="dot" />
    </div>
  ),
};

// ——— Test (non compaiono nell'elenco né nella pagina Docs) ———

export const TestScreenReader: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · testo per gli screen reader',
  render: () => (
    <div className="d-flex gap-4">
      <NotificationBadge data-testid="n" count={4} />
      <NotificationBadge data-testid="z" count={0} />
      <NotificationBadge data-testid="d" type="dot" />
      <IconButton icon={Bell} label="Notifiche" notification={150} />
      <IconButton icon={Mail} label="Messaggi" notification="dot" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId('n')).toHaveTextContent('4 nuove');
    await expect(canvas.queryByTestId('z')).toBeNull(); // con 0 non si mostra
    await expect(canvas.getByTestId('d')).toHaveTextContent('nuove notifiche');
    await expect(canvas.getByRole('button', { name: 'Notifiche, 99+ nuove' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Messaggi, nuove notifiche' })).toBeVisible();
  },
};

import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { ArrowRight, Bell, Calendar, Pencil, Plus, Trash2, X } from 'lucide-react';
import { IconButton, type IconButtonVariant } from './IconButton';
import type { ButtonColor, ButtonSize } from './Button';
import { devDocs, hideFromControls } from '../../storybook/devDocs';

const icons = { ArrowRight, Bell, Calendar, Pencil, Plus, Trash2, X };
const COLORS: ButtonColor[] = ['primary', 'secondary', 'success', 'danger'];
const VARIANTS: IconButtonVariant[] = ['solid', 'outline', 'subtle', 'text'];
const SIZES: ButtonSize[] = ['xs', 'sm', 'md', 'lg'];

/** IconButton con il controllo State di Figma: default / disabled (hover, active e focus li gestisce il browser). */
type Args = ComponentProps<typeof IconButton> & { state?: 'default' | 'disabled' };
function View({ state, disabled, ...props }: Args) {
  return <IconButton {...props} disabled={disabled ?? state === 'disabled'} />;
}
View.displayName = 'IconButton';

// Niente `component`: così l'ordine dei controlli è quello degli argTypes (ordine di Figma) e State sta in fondo.
const meta = {
  title: 'Componenti/Azioni/Icon Button',
  args: {
    icon: Plus,
    notification: 0,
    color: 'primary',
    variant: 'solid',
    size: 'md',
    state: 'default',
    label: 'Aggiungi',
    onClick: fn(),
  },
  argTypes: {
    icon: { name: 'Icon', description: 'Icona del bottone.', options: Object.keys(icons), mapping: icons, control: { type: 'select' } },
    notification: { name: 'Notification', description: 'Numero nel badge di notifica (0 = nascosto). In Figma: Show Notification.', control: { type: 'number', min: 0 } },
    color: { name: 'Color', description: 'Colore.', control: { type: 'select' }, options: COLORS },
    variant: { name: 'Style', description: 'Stile: pieno, contorno, tenue o testo (senza bordo né sfondo).', control: { type: 'select' }, options: VARIANTS },
    size: { name: 'Size', description: 'Taglia.', control: { type: 'select' }, options: SIZES },
    state: { name: 'State', description: 'Stato del bottone. Hover, active e focus li gestisce il browser.', control: { type: 'select' }, options: ['default', 'disabled'] },
    ...hideFromControls('disabled', 'type', 'onClick', 'label', 'notificationLabel', 'tooltip', 'tooltipPlacement'),
  },
  render: args => <View {...args} />,
  parameters: {
    devDocs: devDocs(
      [
        ['label', 'Obbligatoria: il bottone non ha testo visibile, quindi `label` è il nome letto dagli screen reader e il testo del Tooltip.'],
        ['disabled', 'Bottone disabilitato (State = disabled).'],
        ['onClick', 'Funzione chiamata al click (e con Invio o Spazio).'],
        ['type', '`button` (predefinito) oppure `submit` per inviare un form.'],
        ['notification="dot"', 'Pallino senza numero al posto del numero (Notification Badge con Type = dot).'],
        ['notificationLabel', 'Testo letto dagli screen reader dopo il numero del badge (predefinito: "nuove") o per il pallino ("nuove notifiche"). Entra anche nel nome del bottone.'],
        ['tooltip', 'Mostra `label` in un **Tooltip** con il mouse sopra e con il focus da tastiera (predefinito `true`; `false` per toglierlo). Il bottone disabilitato non mostra il tooltip.'],
        ['tooltipPlacement', 'Lato del tooltip: `top` (predefinito), `right`, `bottom`, `left`.'],
      ],
      `<IconButton icon={Trash2} label="Elimina richiesta" variant="text" color="danger" onClick={elimina} />`,
    ),
    docs: {
      description: {
        component: 'Bottone con sola icona (Figma: **Icon Button**). Proprietà allineate al componente Figma (Icon, Color, Style, Size, Show Notification).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Varianti: Story = {
  tags: ['!dev'],
  render: args => (
    <div className="d-flex flex-column gap-3">
      {VARIANTS.map(variant => (
        <div key={variant} className="d-flex align-items-center gap-3">
          <code style={{ width: 64 }}>{variant}</code>
          {COLORS.map(color => (
            <View key={color} {...args} variant={variant} color={color} label={`Aggiungi (${color})`} />
          ))}
        </div>
      ))}
    </div>
  ),
};

export const Taglie: Story = {
  tags: ['!dev'],
  render: args => (
    <div className="d-flex align-items-center gap-3">
      {SIZES.map(size => (
        <View key={size} {...args} size={size} label={`Aggiungi (${size})`} />
      ))}
    </div>
  ),
};

export const ConNotifica: Story = {
  tags: ['!dev'],
  name: 'Con notifica',
  args: { icon: Bell, label: 'Notifiche', variant: 'outline', color: 'secondary', notification: 2 },
};

export const InterazioneNomeAccessibile: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · nome accessibile e click',
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole('button', { name: 'Aggiungi' });
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

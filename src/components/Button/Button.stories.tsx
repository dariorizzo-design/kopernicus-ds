import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ArrowRight, Calendar, Check, Download, Pencil, Plus, Trash2, X } from 'lucide-react';
import { Button, type ButtonColor, type ButtonSize, type ButtonVariant } from './Button';
import { devDocs, hideFromControls } from '../../storybook/devDocs';

const icons = { Nessuna: undefined, ArrowRight, Calendar, Check, Download, Pencil, Plus, Trash2, X };
const iconControl = { options: Object.keys(icons), mapping: icons, control: { type: 'select' as const } };

const COLORS: ButtonColor[] = ['primary', 'secondary', 'success', 'danger'];
const VARIANTS: ButtonVariant[] = ['solid', 'subtle', 'text', 'link'];
const SIZES: ButtonSize[] = ['xs', 'sm', 'md', 'lg'];

/** Button con il controllo State di Figma: default / disabled (hover, active e focus li gestisce il browser). */
type Args = ComponentProps<typeof Button> & { state?: 'default' | 'disabled' };
function View({ state, disabled, ...props }: Args) {
  return <Button {...props} disabled={disabled ?? state === 'disabled'} />;
}
View.displayName = 'Button';

// Niente `component`: così l'ordine dei controlli è quello degli argTypes (ordine di Figma) e State sta in fondo.
const meta = {
  title: 'Componenti/Azioni/Button',
  args: {
    children: 'Giustifica',
    iconLeft: undefined,
    iconRight: undefined,
    notification: 0,
    color: 'primary',
    variant: 'solid',
    size: 'md',
    state: 'default',
    onClick: fn(),
  },
  argTypes: {
    children: { name: 'Label', description: 'Testo del bottone.', control: 'text' },
    iconLeft: { ...iconControl, name: 'Icon Left', description: 'Icona a sinistra del testo.' },
    iconRight: { ...iconControl, name: 'Icon Right', description: 'Icona a destra del testo.' },
    notification: { name: 'Notification', description: 'Numero nel badge di notifica (0 = nascosto). In Figma: Show Notification.', control: { type: 'number', min: 0 } },
    color: { name: 'Color', description: 'Colore. Con Style = link si usa sempre il colore dei link.', control: { type: 'select' }, options: COLORS },
    variant: { name: 'Style', description: 'Stile: pieno, tenue, testo (senza sfondo né bordo, hover tenue) o link.', control: { type: 'select' }, options: VARIANTS },
    size: { name: 'Size', description: 'Taglia.', control: { type: 'select' }, options: SIZES },
    state: { name: 'State', description: 'Stato del bottone. Hover, active e focus li gestisce il browser.', control: { type: 'select' }, options: ['default', 'disabled'] },
    ...hideFromControls('disabled', 'type', 'onClick', 'notificationLabel'),
  },
  render: args => <View {...args} />,
  parameters: {
    devDocs: devDocs(
      [
        ['disabled', 'Bottone disabilitato (State = disabled).'],
        ['onClick', 'Funzione chiamata al click (e con Invio o Spazio).'],
        ['type', '`button` (predefinito) oppure `submit` per inviare un form.'],
        ['notification="dot"', 'Pallino senza numero al posto del numero (Notification Badge con Type = dot).'],
        ['notificationLabel', 'Testo letto dagli screen reader dopo il numero del badge (predefinito: "nuove") o per il pallino ("nuove notifiche").'],
        ['className', 'Classe CSS in più sul bottone.'],
        ['…', 'Gli altri attributi del `<button>` (`aria-*`, `form`, `name`...) passano al bottone.'],
      ],
      `<Button iconLeft={Plus} onClick={apriRichiesta}>Nuova richiesta</Button>
<Button type="submit" variant="subtle">Salva</Button>`,
    ),
    docs: {
      description: {
        component:
          'Bottone del DS Kopernicus, costruito su `.btn` di Bootstrap 5.3. Proprietà allineate al componente Figma **Button** (Color, Style, Size, Icon Left/Right, Show Notification). Lo stato hover/active/focus lo gestisce il browser.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    children: "Button"
  }
};

export const Varianti: Story = {
  tags: ['!dev'],
  render: args => (
    <div className="d-flex flex-column gap-3">
      {VARIANTS.map(variant => (
        <div key={variant} className="d-flex align-items-center gap-3">
          <code style={{ width: 64 }}>{variant}</code>
          {(variant === 'link' ? (['primary'] as ButtonColor[]) : COLORS).map(color => (
            <View key={color} {...args} variant={variant} color={color}>
              {variant === 'link' ? 'Link' : color}
            </View>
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
        <View key={size} {...args} size={size} iconLeft={Calendar}>
          Taglia {size}
        </View>
      ))}
    </div>
  ),
};

export const ConIcone: Story = {
  tags: ['!dev'],
  name: 'Con icone',
  args: { iconLeft: Plus, children: 'Nuova richiesta' },
  render: args => (
    <div className="d-flex align-items-center gap-3">
      <View {...args} />
      <View {...args} iconLeft={undefined} iconRight={ArrowRight} variant="subtle">Continua</View>
      <View {...args} iconLeft={Download} variant="subtle" color="secondary">Esporta</View>
    </div>
  ),
};

export const ConNotifica: Story = {
  tags: ['!dev'],
  name: 'Con notifica',
  args: { children: 'Richieste', variant: 'subtle', notification: 3 },
};

export const Disabilitato: Story = {
  tags: ['!dev'],
  args: { state: 'disabled' },
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole('button', { name: 'Giustifica' });
    await expect(button).toBeDisabled();
    button.click(); // un bottone disabilitato non deve chiamare onClick
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const InterazioneClick: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · click e tastiera',
  play: async ({ canvasElement, args, step }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Giustifica' });

    await step('Il click chiama onClick', async () => {
      await userEvent.click(button);
      await expect(args.onClick).toHaveBeenCalledTimes(1);
    });

    await step('Con Tab il bottone riceve il focus', async () => {
      (document.activeElement as HTMLElement | null)?.blur();
      await userEvent.tab();
      await expect(button).toHaveFocus();
    });

    await step('Invio e Spazio attivano il bottone', async () => {
      await userEvent.keyboard('{Enter}');
      await userEvent.keyboard(' ');
      await expect(args.onClick).toHaveBeenCalledTimes(3);
    });
  },
};

const STATES = ['default', 'hover', 'focus', 'active', 'disabled'] as const;

/** Gli stati forzati con storybook-addon-pseudo-states, per confrontarli con le varianti State di Figma. */
export const Stati: Story = {
  tags: ['!dev'],
  parameters: {
    pseudo: { hover: ['.is-hover'], focusVisible: ['.is-focus'], active: ['.is-active'] },
  },
  render: args => (
    <div className="d-flex flex-column gap-3">
      <div className="d-flex gap-3 ps-5">
        {STATES.map(s => <code key={s} style={{ width: 120 }}>{s}</code>)}
      </div>
      {VARIANTS.flatMap(variant =>
        (variant === 'link' ? (['primary'] as ButtonColor[]) : COLORS).map(color => (
          <div key={variant + color} className="d-flex align-items-center gap-3">
            <code style={{ width: 32 }} title={`${variant} ${color}`}>{variant.slice(0, 3)}</code>
            {STATES.map(s => (
              <div key={s} style={{ width: 120 }}>
                <View {...args} variant={variant} color={color} className={`is-${s}`} disabled={s === 'disabled'}>
                  {color}
                </View>
              </div>
            ))}
          </div>
        )),
      )}
    </div>
  ),
};

/** Anteprima dell'anello di focus (lo stato è forzato solo nell'interfaccia di Storybook).
 *  Il test vero, con il tasto Tab reale, è in Button.test.tsx. */
export const AnelloDiFocus: Story = {
  tags: ['!dev'],
  name: 'Anello di focus',
  parameters: { pseudo: { focusVisible: true } },
};

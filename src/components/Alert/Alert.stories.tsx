import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { CircleCheck, CircleX, Info, TriangleAlert, type LucideIcon } from 'lucide-react';
import { Alert, type AlertColor } from './Alert';
import { devDocs } from '../../storybook/devDocs';
import { demoLink } from '../../storybook/demoLink';

const icons: Record<string, LucideIcon> = { Info, CircleCheck, CircleX, TriangleAlert };
const COLORS: AlertColor[] = ['info', 'success', 'danger', 'warning'];
const ICON_BY_COLOR: Record<AlertColor, LucideIcon> = { info: Info, success: CircleCheck, danger: CircleX, warning: TriangleAlert };

interface Args {
  message: string;
  linkText: string;
  showLink: boolean;
  showClose: boolean;
  showIcon: boolean;
  icon: LucideIcon;
  color: AlertColor;
  onClose?: () => void;
}

/** Alert con i controlli di Figma. */
function View({ message, linkText, showLink, showClose, showIcon, icon, ...props }: Args) {
  return (
    <Alert {...props} icon={showIcon ? icon : undefined} link={showLink ? { label: linkText, ...demoLink(linkText) } : undefined} dismissible={showClose}>
      {message}
    </Alert>
  );
}

// Pannello Controls: proprietà di Figma con i nomi comuni del DS, nell'ordine di Figma.
const meta = {
  title: 'Componenti/Feedback/Alert',
  args: {
    message: 'A simple alert with',
    linkText: 'an example link',
    showLink: true,
    showClose: false,
    showIcon: false,
    icon: Info,
    color: 'info',
  },
  argTypes: {
    message: { name: 'Message', description: 'Messaggio.', control: 'text' },
    linkText: { name: 'Link text', description: 'Testo del link dopo il messaggio (con Show Link).', control: 'text' },
    showLink: { name: 'Show Link', description: 'Link dopo il messaggio.', control: 'boolean' },
    showClose: { name: 'Show Close button', description: 'Bottone di chiusura a destra.', control: 'boolean' },
    showIcon: { name: 'Show Icon', description: 'Icona a sinistra.', control: 'boolean' },
    icon: { name: 'Icon', description: 'Icona Lucide (con Show Icon acceso).', options: Object.keys(icons), mapping: icons, control: { type: 'select' } },
    color: { name: 'Color', description: 'Colore. `info` è grigio.', control: { type: 'select' }, options: COLORS },
    onClose: { table: { disable: true } },
  },
  render: args => (
    <div style={{ width: 576, maxWidth: '100%' }}>
      <View {...args} />
    </div>
  ),
  parameters: {
    devDocs: devDocs(
      [
        ['children', 'Il messaggio (Message).'],
        ['link', '`{ label, href?, onClick? }`: link dopo il messaggio (Show Link).'],
        ['dismissible, onClose', 'Bottone di chiusura (Show Close button). Con `onClose` la chiusura la gestisce la pagina (che decide anche dove portare il focus); con solo `dismissible` l\'alert si nasconde da solo.'],
        ['closeLabel', 'Nome del bottone di chiusura per gli screen reader (predefinito "Chiudi avviso").'],
        ['role', 'Predefinito `alert` per danger e warning (annunciato subito), `status` per info e success (annunciato senza interrompere).'],
        ['className, ...', 'Classe CSS in più e gli altri attributi di `<div>`.'],
      ],
      `<Alert color="danger" icon={CircleX} link={{ label: 'Riprova', onClick: salva }} onClose={chiudi}>
  Salvataggio non riuscito.
</Alert>`,
    ),
    docs: {
      description: {
        component:
          'Messaggio in evidenza nella pagina (Figma: **Alert**), costruito su `.alert` di Bootstrap 5.3 nello stile tenue. ' +
          'Link, icona e bottone di chiusura sono opzionali; la X è a colore pieno per il contrasto 3:1 (WCAG 1.4.11). ' +
          'Proprietà allineate al componente Figma (Message text, Link text, Show Link, Show Close button, Show Icon, Icon, Color).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** I quattro colori, con icona e chiusura. */
export const Colori: Story = {
  tags: ['!dev'],
  render: args => (
    <div className="d-flex flex-column gap-2" style={{ width: 576, maxWidth: '100%' }}>
      {COLORS.map(color => (
        <View key={color} {...args} color={color} showIcon icon={ICON_BY_COLOR[color]} showClose />
      ))}
    </div>
  ),
};

export const TestoLungo: Story = {
  tags: ['!dev'],
  name: 'Testo lungo',
  args: {
    message: 'La richiesta è stata inviata al responsabile. Riceverai una notifica quando verrà approvata o rifiutata; nel frattempo puoi modificarla dalla pagina delle richieste.',
    linkText: 'Vai alle richieste',
    showIcon: true,
    showClose: true,
    color: 'success',
    icon: CircleCheck,
  },
};

// ——— Test (non compaiono nell'elenco né nella pagina Docs) ———

export const TestChiusura: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · chiusura con mouse e tastiera',
  render: () => (
    <div className="d-flex flex-column gap-2" style={{ width: 576 }}>
      <Alert color="success" dismissible>Value 1</Alert>
      <Alert color="danger" onClose={closeSpy}>Value 2</Alert>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Value 1'); // success: status
    await expect(canvas.getByRole('alert')).toHaveTextContent('Value 2'); // danger: alert
    const [first, second] = canvas.getAllByRole('button', { name: 'Chiudi avviso' });
    await userEvent.click(first);
    await expect(canvas.queryByRole('status')).toBeNull(); // senza onClose si nasconde da solo
    second.focus();
    await userEvent.keyboard('{Enter}');
    await expect(closeSpy).toHaveBeenCalledOnce();
    await expect(canvas.getByRole('alert')).toBeVisible(); // con onClose decide la pagina
  },
};
const closeSpy = fn();

export const TestLink: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · il link d\'esempio non lascia la pagina',
  play: async ({ canvas }) => {
    const before = window.location.href;
    await userEvent.click(canvas.getByRole('link', { name: 'an example link' }));
    await expect(window.location.href).toBe(before);
  },
};

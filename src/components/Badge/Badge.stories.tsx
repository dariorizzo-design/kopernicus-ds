import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { CircleAlert, CircleCheck, CircleX, Clock, Info, TriangleAlert, type LucideIcon } from 'lucide-react';
import { Badge, type BadgeColor, type BadgeSize } from './Badge';
import { devDocs } from '../../storybook/devDocs';

const icons: Record<string, LucideIcon> = { Info, CircleCheck, CircleAlert, CircleX, TriangleAlert, Clock };
const COLORS: BadgeColor[] = ['primary', 'secondary', 'success', 'danger', 'warning'];
const SIZES: BadgeSize[] = ['sm', 'md'];

interface Args {
  label: string;
  showIcon: boolean;
  icon: LucideIcon;
  color: BadgeColor;
  size: BadgeSize;
}

/** Badge con i controlli di Figma: Show Icon accende l'icona scelta in Icon. */
function View({ label, showIcon, icon, ...props }: Args) {
  return <Badge {...props} icon={showIcon ? icon : undefined}>{label}</Badge>;
}

// Pannello Controls: proprietà di Figma, nell'ordine di Figma (Label, Show Icon, Icon, Color, Size).
const meta = {
  title: 'Componenti/Dati e contenuti/Badge',
  args: {
    label: 'Badge',
    showIcon: false,
    icon: Info,
    color: 'primary',
    size: 'sm',
  },
  argTypes: {
    label: { name: 'Label', description: 'Testo del badge.', control: 'text' },
    showIcon: { name: 'Show Icon', description: 'Icona a sinistra del testo.', control: 'boolean' },
    icon: { name: 'Icon', description: 'Icona Lucide (con Show Icon acceso). Ha il colore del testo.', options: Object.keys(icons), mapping: icons, control: { type: 'select' } },
    color: { name: 'Color', description: 'Colore.', control: { type: 'select' }, options: COLORS },
    size: { name: 'Size', description: 'Taglia: sm testo 14 px, md testo 16 px.', control: { type: 'select' }, options: SIZES },
  },
  render: args => <View {...args} />,
  parameters: {
    devDocs: devDocs(
      [
        ['children', 'Il testo del badge (Label).'],
        ['icon', 'Icona Lucide a sinistra (Show Icon + Icon). È nascosta agli screen reader: il significato deve stare nel testo.'],
        ['className, ...', 'Classe CSS in più e gli altri attributi di `<span>`.'],
      ],
      `<Badge color="success" icon={CircleCheck}>Approvata</Badge>
<Badge color="warning" size="md">In attesa</Badge>`,
    ),
    docs: {
      description: {
        component:
          'Etichetta tenue nello stile degli alert (Figma: **Badge**), per stati e categorie. Non è cliccabile. ' +
          'Icona opzionale a sinistra, dello stesso colore del testo. Proprietà allineate al componente Figma (Label, Show Icon, Icon, Color, Size).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Tutti i colori nelle due taglie, come le varianti di Figma. */
export const ColoriETaglie: Story = {
  tags: ['!dev'],
  name: 'Colori e taglie',
  render: args => (
    <div className="d-flex flex-column gap-3">
      {SIZES.map(size => (
        <div key={size} className="d-flex align-items-center gap-2">
          {COLORS.map(color => (
            <View key={color} {...args} size={size} color={color} label={color} />
          ))}
        </div>
      ))}
    </div>
  ),
};

export const ConIcona: Story = {
  tags: ['!dev'],
  name: 'Con icona',
  render: args => (
    <div className="d-flex flex-column gap-3">
      {SIZES.map(size => (
        <div key={size} className="d-flex align-items-center gap-2">
          <View {...args} size={size} color="primary" showIcon icon={Info} label="Value 1" />
          <View {...args} size={size} color="secondary" showIcon icon={Clock} label="Value 2" />
          <View {...args} size={size} color="success" showIcon icon={CircleCheck} label="Value 3" />
          <View {...args} size={size} color="danger" showIcon icon={CircleX} label="Value 4" />
          <View {...args} size={size} color="warning" showIcon icon={TriangleAlert} label="Value 5" />
        </div>
      ))}
    </div>
  ),
};

// ——— Test (non compaiono nell'elenco né nella pagina Docs) ———

export const TestIcona: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · icona nascosta agli screen reader',
  args: { showIcon: true, label: 'Value 1' },
  play: async ({ canvasElement, canvas }) => {
    await expect(canvas.getByText('Value 1')).toBeVisible();
    const icon = canvasElement.querySelector('svg.kp-badge__icon');
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    await expect(canvasElement.querySelector('.kp-badge')).toHaveTextContent(/^Value 1$/);
  },
};

import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Avatar, type AvatarColor, type AvatarSize, type AvatarStatus, type AvatarType } from './Avatar';
import { devDocs } from '../../storybook/devDocs';

const COLORS: AvatarColor[] = ['blue', 'gray', 'green', 'red', 'yellow', 'indigo', 'purple', 'pink', 'orange', 'teal', 'cyan'];
const SIZES: AvatarSize[] = ['sm', 'md', 'lg'];
const STATUSES: AvatarStatus[] = ['online', 'away', 'busy', 'offline'];

// Foto di esempio (un'immagine SVG inline: niente richieste esterne)
const PHOTO =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6ea8fe"/><stop offset="1" stop-color="#20c997"/></linearGradient></defs><rect width="48" height="48" fill="url(#g)"/><circle cx="24" cy="19" r="8" fill="#fff" opacity=".85"/><rect x="10" y="31" width="28" height="20" rx="10" fill="#fff" opacity=".85"/></svg>',
  );

interface Args {
  initials: string;
  showStatus: boolean;
  status: AvatarStatus;
  type: AvatarType;
  color: AvatarColor;
  size: AvatarSize;
  name?: string;
  src?: string;
}

/** Avatar con i controlli di Figma: Show Status accende il pallino con lo Status scelto. */
function View({ showStatus, status, ...props }: Args) {
  return <Avatar {...props} status={showStatus ? status : undefined} />;
}

// Pannello Controls: proprietà di Figma nell'ordine di Figma (Status è la proprietà dello Status Badge annidato).
const meta = {
  title: 'Componenti/Dati e contenuti/Avatar',
  args: {
    initials: 'AB',
    showStatus: false,
    status: 'online',
    type: 'initials',
    color: 'blue',
    size: 'sm',
  },
  argTypes: {
    initials: { name: 'Initials', description: 'Iniziali mostrate (con Type = initials).', control: 'text' },
    showStatus: { name: 'Show Status', description: 'Pallino di stato in basso a destra.', control: 'boolean' },
    status: { name: 'Status', description: 'Stato nel pallino (con Show Status acceso).', control: { type: 'select' }, options: STATUSES },
    type: { name: 'Type', description: 'Iniziali o immagine. Senza foto l\'immagine è l\'icona segnaposto.', control: { type: 'select' }, options: ['initials', 'image'] },
    color: { name: 'Color', description: 'Colore delle iniziali (con Type = image non conta).', control: { type: 'select' }, options: COLORS },
    size: { name: 'Size', description: 'Taglia: sm 32, md 40, lg 48 px.', control: { type: 'select' }, options: SIZES },
    name: { table: { disable: true } },
    src: { table: { disable: true } },
  },
  render: args => <View {...args} />,
  parameters: {
    devDocs: devDocs(
      [
        ['name', 'Nome della persona: gli screen reader leggono l\'avatar come un\'immagine con questo nome (e lo stato, es. "Anna Bianchi, online"). Senza `name` l\'avatar è decorativo: usalo così quando il nome è già scritto accanto.'],
        ['initials', 'Se manca si ricava da `name`: prima lettera della prima e dell\'ultima parola ("Anna Maria Bianchi" → "AB").'],
        ['src', 'Foto della persona, con `type="image"`. Viene ritagliata nel cerchio.'],
        ['status', '`online`, `away` (letto "assente"), `busy` ("occupato"), `offline`.'],
        ['className, ...', 'Classe CSS in più e gli altri attributi di `<span>`.'],
      ],
      `<Avatar name="Anna Bianchi" color="teal" size="md" status="online" />
<Avatar name="Marco Rossi" type="image" src={utente.foto} />`,
    ),
    docs: {
      description: {
        component:
          'Cerchio che rappresenta una persona (Figma: **Avatar**): iniziali nei colori tenui, oppure foto o icona segnaposto. ' +
          'Pallino di stato opzionale in basso a destra (Figma: **Status Badge**). Proprietà allineate al componente Figma (Initials, Show Status, Status, Type, Color, Size).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Gli 11 colori delle iniziali, come le varianti di Figma. */
export const Colori: Story = {
  tags: ['!dev'],
  render: args => (
    <div className="d-flex flex-wrap gap-2" style={{ maxWidth: 480 }}>
      {COLORS.map(color => (
        <View key={color} {...args} color={color} />
      ))}
    </div>
  ),
};

export const TaglieEStati: Story = {
  tags: ['!dev'],
  name: 'Taglie e stati',
  render: args => (
    <div className="d-flex flex-column gap-3">
      {SIZES.map(size => (
        <div key={size} className="d-flex align-items-center gap-3">
          {STATUSES.map(status => (
            <View key={status} {...args} size={size} showStatus status={status} />
          ))}
        </div>
      ))}
    </div>
  ),
};

export const Immagine: Story = {
  tags: ['!dev'],
  render: args => (
    <div className="d-flex align-items-center gap-3">
      {SIZES.map(size => (
        <View key={size} {...args} type="image" size={size} />
      ))}
      {SIZES.map(size => (
        <View key={`foto-${size}`} {...args} type="image" size={size} src={PHOTO} name="Anna Bianchi" showStatus />
      ))}
    </div>
  ),
};

// ——— Test (non compaiono nell'elenco né nella pagina Docs) ———

export const TestNome: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · nome e stato per gli screen reader',
  render: () => (
    <div className="d-flex gap-3">
      <Avatar name="Anna Maria Bianchi" status="busy" color="teal" />
      <Avatar data-testid="deco" initials="MR" />
    </div>
  ),
  play: async ({ canvas }) => {
    const avatar = canvas.getByRole('img', { name: 'Anna Maria Bianchi, occupato' });
    await expect(avatar).toHaveTextContent('AB'); // iniziali ricavate dal nome
    await expect(canvas.getByTestId('deco')).toHaveAttribute('aria-hidden', 'true'); // senza nome è decorativo
  },
};

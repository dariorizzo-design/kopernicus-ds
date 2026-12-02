import type { Meta, StoryObj } from '@storybook/react-vite';
import { devDocs } from '../../storybook/devDocs';
import { MenuSection } from './MenuSection';

interface Args { label: string; collapsed: boolean }

const meta = {
  title: 'Componenti/Navigazione/Menu Section',
  args: { label: 'Sezione', collapsed: false },
  argTypes: {
    label: { name: 'Title', control: 'text' },
    collapsed: { name: 'Collapsed', control: 'boolean' },
  },
  decorators: [Story => <ul style={{ width: 240, margin: 0, padding: 24, listStyle: 'none' }}><Story /></ul>],
  parameters: {
    devDocs: devDocs(
      [
        ['label', 'Titolo del gruppo di voci. Nel menu compresso resta solo come nome accessibile della linea.'],
        ['collapsed', 'Versione compressa: una linea di separazione (predefinito: lo stato del Side Menu).'],
      ],
      `<MenuSection label="Generale" />`,
    ),
    docs: { description: { component: 'Titolo di un gruppo di voci del menu laterale (Figma: **Menu Section**): testo piccolo in secondary-color; compresso diventa una linea di separazione.' } },
  },
  render: a => <MenuSection label={a.label} collapsed={a.collapsed} />,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

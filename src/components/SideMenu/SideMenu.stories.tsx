import type { Meta, StoryObj } from '@storybook/react-vite';
import { Gauge, LogOut, Settings, ShoppingCart, Users } from 'lucide-react';
import { fn } from 'storybook/test';
import { devDocs } from '../../storybook/devDocs';
import { MenuItem } from '../MenuItem/MenuItem';
import { MenuSection } from '../MenuSection/MenuSection';
import { SideMenu } from './SideMenu';

interface Args { collapsed: boolean; onCollapsedChange: (c: boolean) => void }

const meta = {
  title: 'Componenti/Navigazione/Side Menu',
  args: { collapsed: false, onCollapsedChange: fn() },
  argTypes: {
    collapsed: { name: 'Collapsed', description: 'Menu compresso (solo icone). Si cambia anche col bottone in alto.', control: 'boolean' },
    onCollapsedChange: { table: { disable: true } },
  },
  parameters: {
    layout: 'fullscreen',
    devDocs: devDocs(
      [
        ['children', 'Le voci (`MenuItem`) e le sezioni (`MenuSection`): leggono da sole se il menu è compresso.'],
        ['collapsed, defaultCollapsed, onCollapsedChange', 'Menu compresso (controllato o iniziale) e funzione chiamata quando cambia.'],
        ['logo, logoCollapsed', 'Logo esteso e logo quadrato (predefiniti: segnaposto). Compare quello giusto per lo stato.'],
        ['footer', 'Spazio in fondo al menu, sotto le voci e separato da una linea (per esempio la persona che ha fatto l\'accesso). Resta in fondo anche quando le voci sono poche; legge lo stato esteso o compresso con `useSideMenu()`.'],
        ['label', 'Nome della navigazione per gli screen reader (predefinito "Menu principale").'],
      ],
      `<SideMenu>
  <MenuSection label="Generale" />
  <MenuItem icon={Gauge} label="Dashboard" active />
  <MenuItem icon={Users} label="Clienti" badge={4} />
</SideMenu>`,
    ),
    docs: { description: { component: 'Menu laterale dell\'app (Figma: **Side Menu**), esteso (260 px) o compresso (64 px, solo icone, con il nome in un tooltip). In alto il logo e il bottone che comprime o espande; sotto sezioni e voci. Le voci possono avere un badge e delle sottovoci. Si compone con **Menu Item** e **Menu Section**.' } },
  },
  render: a => (
    <div style={{ height: 520, display: 'flex' }}>
      <SideMenu key={String(a.collapsed)} defaultCollapsed={a.collapsed} onCollapsedChange={a.onCollapsedChange}>
        <MenuSection label="Sezione" />
        <MenuItem icon={Gauge} label="Dashboard" active />
        <MenuItem icon={Users} label="Clienti" badge={4} />
        <MenuItem icon={ShoppingCart} label="Ordini" defaultExpanded>
          <MenuItem level={2} label="In corso" />
          <MenuItem level={2} label="Completati" />
        </MenuItem>
        <MenuSection label="Sezione" />
        <MenuItem icon={Settings} label="Impostazioni" />
        <MenuItem icon={LogOut} label="Esci" />
      </SideMenu>
    </div>
  ),
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Compresso: Story = { tags: ['!dev'], args: { collapsed: true } };

import { Fragment } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CalendarDays, FileText, Gauge, IdCard } from 'lucide-react';
import { fn } from 'storybook/test';
import { devDocs } from '../../storybook/devDocs';
import { MenuItem } from './MenuItem';

interface Args { label: string; level: 1 | 2; active: boolean; disabled: boolean; collapsed: boolean; showBadge: boolean; onClick: () => void }

const meta = {
  title: 'Componenti/Navigazione/Menu Item',
  args: { label: 'Voce di menu', level: 1, active: false, disabled: false, collapsed: false, showBadge: false, onClick: fn() },
  argTypes: {
    label: { name: 'Title', control: 'text' },
    level: { name: 'Level', control: { type: 'inline-radio' }, options: [1, 2] },
    active: { name: 'State = active', control: 'boolean' },
    disabled: { name: 'State = disabled', control: 'boolean' },
    collapsed: { name: 'Collapsed', control: 'boolean' },
    showBadge: { name: 'Show Badge', control: 'boolean' },
    onClick: { table: { disable: true } },
  },
  decorators: [Story => <ul style={{ width: 260, margin: 0, padding: 24, listStyle: 'none' }}><Story /></ul>],
  parameters: {
    devDocs: devDocs(
      [
        ['label, icon', 'Testo e icona Lucide. Al livello 2 l\'icona è facoltativa: senza, la sottovoce è solo testo.'],
        ['level', 'Livello (Figma: Level): 1 (predefinito) o 2, sottovoce rientrata (con o senza icona).'],
        ['active, disabled', 'Voce della pagina corrente (`aria-current="page"`) e voce disabilitata.'],
        ['badge', 'Numero nel badge di notifica.'],
        ['collapsed', 'Versione compressa, solo icona (predefinito: lo stato del Side Menu).'],
        ['children, expanded, defaultExpanded, onExpandedChange', 'Sottovoci: la voce mostra il chevron e le apre o chiude, con una breve animazione dell\'altezza (quasi immediata con "riduci animazioni").'],
        ['href, onClick', 'Con `href` è un link, altrimenti un bottone.'],
      ],
      `<MenuItem icon={ShoppingCart} label="Ordini" badge={2}>
  <MenuItem level={2} label="In corso" />
</MenuItem>`,
    ),
    docs: { description: { component: 'Voce del menu laterale (Figma: **Menu Item**): icona, testo, badge e chevron. Stati default, hover, active, disabled e focus; due livelli; versione compressa con la sola icona.' } },
  },
  render: a => <MenuItem icon={Gauge} label={a.label} level={a.level} active={a.active} disabled={a.disabled} collapsed={a.collapsed} badge={a.showBadge ? 4 : undefined} onClick={a.onClick} />,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Gli stati (l'hover e il focus si vedono con il mouse e con Tab). */
export const Stati: Story = {
  tags: ['!dev'],
  render: () => (
    <li style={{ listStyle: 'none', width: 'max-content' }}><ul style={{ display: 'grid', gridTemplateColumns: '240px 240px 40px', gap: 12, margin: 0, padding: 24, listStyle: 'none', alignItems: 'start' }}>
      {[{}, { active: true }, { disabled: true }].map((p, i) => (
        <Fragment key={i}>
          <MenuItem icon={Gauge} label="Voce di menu" badge={4} {...p} />
          <MenuItem level={2} label="Sottovoce" {...p} />
          <MenuItem icon={Gauge} label="Voce di menu" collapsed badge={4} {...p} />
        </Fragment>
      ))}
    </ul></li>
  ),
};

/** Voce con sottovoci con icona: si aprono e chiudono con una breve animazione dell'altezza. */
export const ConSottovoci: Story = {
  tags: ['!dev'],
  render: () => (
    <MenuItem icon={IdCard} label="Il mio cartellino" defaultExpanded>
      <MenuItem level={2} icon={CalendarDays} label="Presenze" active />
      <MenuItem level={2} icon={FileText} label="Giustificativi" badge={1} />
    </MenuItem>
  ),
};

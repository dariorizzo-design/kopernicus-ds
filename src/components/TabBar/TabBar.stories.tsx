import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bell, House, MessageCircle, Search, UserCircle } from 'lucide-react';
import { devDocs } from '../../storybook/devDocs';
import { TabBarItem } from '../TabBarItem/TabBarItem';
import { TabBar } from './TabBar';

const ALL = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'cerca', label: 'Cerca', icon: Search },
  { id: 'notifiche', label: 'Notifiche', icon: Bell },
  { id: 'messaggi', label: 'Messaggi', icon: MessageCircle },
  { id: 'profilo', label: 'Profilo', icon: UserCircle },
];
// Le voci per 3, 4 e 5 elementi, come in Figma
const PICK: Record<number, string[]> = { 3: ['home', 'cerca', 'profilo'], 4: ['home', 'cerca', 'notifiche', 'profilo'], 5: ALL.map(i => i.id) };

function Demo({ items }: { items: number }) {
  const [active, setActive] = useState('home');
  return (
    <TabBar>
      {ALL.filter(i => PICK[items].includes(i.id)).map(i => (
        <TabBarItem key={i.id} label={i.label} icon={i.icon} active={active === i.id} onClick={() => setActive(i.id)} />
      ))}
    </TabBar>
  );
}

interface Args { items: 3 | 4 | 5 }

const meta = {
  title: 'Componenti/Navigazione/Tab Bar',
  args: { items: 4 },
  argTypes: { items: { name: 'Items', control: { type: 'inline-radio' }, options: [3, 4, 5] } },
  decorators: [Story => <div style={{ width: 375 }}><Story /></div>],
  parameters: {
    devDocs: devDocs(
      [
        ['children', 'Da 3 a 5 `TabBarItem`: si dividono la larghezza in parti uguali.'],
        ['label', 'Nome della navigazione per gli screen reader (predefinito "Navigazione principale").'],
        ['TabBarItem: label, icon', 'Testo e icona Lucide della voce.'],
        ['TabBarItem: active', 'Voce della sezione corrente (blu, `aria-current="page"`).'],
        ['TabBarItem: href, onClick', 'Con `href` è un link, altrimenti un bottone.'],
      ],
      `<TabBar>
  <TabBarItem label="Home" icon={House} active />
  <TabBarItem label="Cerca" icon={Search} />
  <TabBarItem label="Profilo" icon={UserCircle} />
</TabBar>`,
    ),
    docs: { description: { component: 'Barra di navigazione in basso del mobile (Figma: **Tab Bar**) con 3, 4 o 5 voci (**Tab Bar Item**: icona sopra e testo sotto, attiva in blu). Alta 56 px, con una linea sopra. Non si posiziona da sola: usa `position: fixed` in basso.' } },
  },
  render: a => <Demo key={a.items} items={a.items} />,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const TreVoci: Story = { tags: ['!dev'], args: { items: 3 } };
export const CinqueVoci: Story = { tags: ['!dev'], args: { items: 5 } };

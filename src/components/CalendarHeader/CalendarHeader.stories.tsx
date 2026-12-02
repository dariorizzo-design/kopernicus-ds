import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { devDocs } from '../../storybook/devDocs';
import { fn } from 'storybook/test';
import { CalendarCheck } from 'lucide-react';
import { Button } from '../Button/Button';
import { CalendarHeader, CalendarWeekdays } from './CalendarHeader';

const VIEWS = [
  { value: 'day', label: 'Giorno' },
  { value: 'week', label: 'Settimana' },
  { value: 'month', label: 'Mese' },
  { value: 'year', label: 'Anno' },
  { value: 'agenda', label: 'Agenda' },
];

interface Args { title: string; showToday: boolean; showViews: boolean; showAction: boolean; actionLabel: string; onPrevious: () => void; onNext: () => void; onToday: () => void }

const meta = {
  title: 'Componenti/Calendario/Calendar Header',
  args: { title: 'Novembre 2026', showToday: true, showViews: true, showAction: false, actionLabel: 'Giustifica', onPrevious: fn(), onNext: fn(), onToday: fn() },
  argTypes: {
    title: { name: 'Title', control: 'text' },
    showToday: { name: 'Show Today', control: 'boolean' },
    showViews: { name: 'Show View select', control: 'boolean' },
    showAction: { name: 'Show Action', control: 'boolean' },
    actionLabel: { name: 'Action label', control: 'text' },
    onPrevious: { table: { disable: true } },
    onNext: { table: { disable: true } },
    onToday: { table: { disable: true } },
  },
  parameters: {
    layout: 'padded',
    devDocs: devDocs(
      [
        ['title', 'Titolo del periodo, già formattato (es. "Novembre 2026").'],
        ['onPrevious, onNext', 'Chiamate al click sulle frecce.'],
        ['onToday', 'Se c\'è, compare il bottone "Oggi".'],
        ['views, view, onViewChange', 'Viste della select (`{ value, label }`), quella attiva e la funzione chiamata al cambio. Senza `views` la select non compare.'],
        ['action', 'Bottone d\'azione a destra (es. "Giustifica"): di solito un `Button` sm con icona.'],
        ['viewLabel', 'Nome accessibile della select (predefinito "Vista del calendario").'],
        ['previousLabel, nextLabel', 'Nomi accessibili delle frecce (es. "Mese precedente").'],
      ],
      `<CalendarHeader
  title="Novembre 2026"
  onToday={goToday}
  onPrevious={prev}
  onNext={next}
  views={[{ value: 'month', label: 'Mese' }, { value: 'week', label: 'Settimana' }]}
  view={view}
  onViewChange={setView}
  action={<Button size="sm" iconLeft={CalendarCheck}>Giustifica</Button>}
/>`,
    ),
    docs: { description: { component: 'Intestazione del calendario (Figma: **Calendar Toolbar**): frecce e titolo vicini, poi Oggi; a destra, dopo uno spazio flessibile, la select della vista e un bottone d\'azione. Ogni parte è facoltativa: Employee Calendar usa solo frecce e titolo. Nello stesso file c\'è **Calendar Weekdays**, la riga con i nomi dei giorni della settimana. Proprietà allineate al componente Figma (Title, Show Today, Show Views).' } },
  },
  render: function Render(a) {
    const [view, setView] = useState('month');
    return (
      <CalendarHeader title={a.title} onPrevious={a.onPrevious} onNext={a.onNext} onToday={a.showToday ? a.onToday : undefined} views={a.showViews ? VIEWS : undefined} view={view} onViewChange={setView} action={a.showAction ? <Button size="sm" iconLeft={CalendarCheck}>{a.actionLabel}</Button> : undefined} />
    );
  },
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** Come nel calendario delle presenze: solo frecce e titolo. */
export const Semplice: Story = {
  tags: ['!dev'], args: { showToday: false, showViews: false } };

/** La riga dei giorni della settimana, nei due aspetti. */
export const GiorniDellaSettimana: Story = {
  tags: ['!dev'],
  parameters: { controls: { disable: true } },
  render: () => {
    const week = ['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29'];
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: 560 }}>
        <div role="grid" aria-label="grid"><CalendarWeekdays week={week} appearance="grid" /></div>
        <div role="grid" aria-label="tile"><CalendarWeekdays week={week} appearance="tile" /></div>
      </div>
    );
  },
};

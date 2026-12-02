import type { Meta, StoryObj } from '@storybook/react-vite';
import { CalendarClock, Hourglass, Palmtree, TrendingUp } from 'lucide-react';
import { fn } from 'storybook/test';
import { devDocs } from '../../storybook/devDocs';
import { ABSENCE_TYPES, type AbsenceType } from '../AbsenceChip/absences';
import { Widget, type WidgetSize, type WidgetTone } from './Widget';

const TONES: WidgetTone[] = ['neutral', 'warning', 'success', 'danger', 'info', 'blue', 'yellow', 'purple', 'teal', 'orange', 'pink', 'gray'];
const FIGMA_TONES = TONES.slice(0, 5);
const SIZES: WidgetSize[] = ['sm', 'md'];

interface Args { size: WidgetSize; tone: WidgetTone; title: string; value: string; label: string; showAction: boolean; onAction: () => void }

const meta = {
  title: 'Componenti/Dati e contenuti/Widget',
  args: { size: 'sm', tone: 'neutral', title: 'Titolo', value: '12', label: 'descrizione', showAction: true, onAction: fn() },
  argTypes: {
    size: { name: 'Size', control: { type: 'inline-radio' }, options: SIZES },
    tone: { name: 'Tone', control: { type: 'select' }, options: TONES },
    title: { name: 'Title', description: 'Solo nella taglia md.', control: 'text', if: { arg: 'size', eq: 'md' } },
    value: { name: 'Value', control: 'text' },
    label: { name: 'Label', control: 'text' },
    showAction: { name: 'Show Action', control: 'boolean' },
    onAction: { table: { disable: true } },
  },
  parameters: {
    devDocs: devDocs(
      [
        ['size', 'Taglia (Figma: Size): `sm` (predefinita, in riga) o `md` (con titolo e numero grande).'],
        ['tone', 'Tono (Figma: Tone): neutral (predefinito), warning, success, danger o info; in più i colori delle presenze (blue, yellow, purple, teal, orange, pink, gray) come nelle Absence Chip.'],
        ['icon', 'Icona Lucide nel riquadro a sinistra.'],
        ['value, label, title', 'Valore in evidenza, descrizione sotto (o accanto) e titolo (solo md).'],
        ['onAction, actionLabel', 'Click sull\'azione a freccia (senza, l\'azione non compare) e suo nome accessibile.'],
        ['className, ...', 'Gli altri attributi del `<div>`.'],
      ],
      `<Widget size="md" tone="warning" icon={CalendarClock} title="Da giustificare" value={2} label="giorni" onAction={openList} />`,
    ),
    docs: { description: { component: 'Riepilogo con un numero in evidenza (Figma: **Widget**), per esempio "Da giustificare", "Richieste in attesa" o "Ferie residue". Taglia **sm** in riga e **md** con titolo e numero grande; cinque toni che colorano il riquadro dell\'icona. L\'azione a destra è un Icon Button con la freccia.\n\n' +
          '### Larghezza\n\n' +
          'Il Widget **non ha una larghezza fissa**: prende quella dello spazio che gli assegni, cioè delle colonne della griglia.\n\n' +
          '- **Nella pagina desktop occupa 3 colonne** (il Widget small), una accanto all\'altra: tre widget occupano 9 colonne su 12. Se le colonne danno meno del minimo, se ne usano di più (4 sotto i 1280 px).\n' +
          '- **Larghezza minima 220 px.** Sotto questa misura icona, numero, descrizione e freccia non ci stanno più.\n' +
          '- **La descrizione** sta su una riga. Se è lunga va a capo e il widget cresce in altezza: si evita scrivendo testi brevi (per esempio "giorni di ferie").\n' +
          '- **Chi decide le colonne è la pagina**, non il widget: il widget riempie lo spazio che riceve.\n' +
          '- I 240 px del Figma sono una misura di riferimento, non un vincolo.\n\n' +
          'Nelle storie il Widget sta in un riquadro largo 240 px, come nel Figma.' } },
  },
  render: a => <Widget size={a.size} tone={a.tone} icon={TrendingUp} title={a.title} value={a.value} label={a.label} onAction={a.showAction ? a.onAction : undefined} />,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { decorators: [Story => <div style={{ width: 240 }}><Story /></div>] };

/** Le due taglie in tutti i toni. */
export const Toni: Story = {
  tags: ['!dev'],
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 240px)', gap: 16, alignItems: 'start' }}>
      {SIZES.flatMap(size => FIGMA_TONES.map(tone => <Widget key={`${size}-${tone}`} size={size} tone={tone} icon={TrendingUp} title="Titolo" value="12" label="descrizione" onAction={() => {}} />))}
    </div>
  ),
};

/** Le presenze, con gli stessi colori e icone delle Absence Chip (per esempio le ferie in rosa). */
export const Presenze: Story = {
  tags: ['!dev'],
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 240px)', gap: 16, alignItems: 'start' }}>
      {(Object.keys(ABSENCE_TYPES) as AbsenceType[]).map(t => (
        <Widget key={t} size="md" tone={ABSENCE_TYPES[t].color} icon={ABSENCE_TYPES[t].icon} title={ABSENCE_TYPES[t].label} value={t === 'ferie' ? 14 : 3} label="giorni" onAction={() => {}} />
      ))}
      {(Object.keys(ABSENCE_TYPES) as AbsenceType[]).map(t => (
        <Widget key={`sm-${t}`} tone={ABSENCE_TYPES[t].color} icon={ABSENCE_TYPES[t].icon} value={t === 'ferie' ? 14 : 3} label={ABSENCE_TYPES[t].label} onAction={() => {}} />
      ))}
    </div>
  ),
};

/** Come nel calendario del dipendente. */
export const Esempio: Story = {
  tags: ['!dev'],
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 240px)', gap: 16, alignItems: 'start' }}>
      <Widget size="md" tone="yellow" icon={CalendarClock} title="Da giustificare" value={2} label="giorni" onAction={() => {}} />
      <Widget size="md" tone="info" icon={Hourglass} title="Richieste in attesa" value={1} label="richiesta" onAction={() => {}} />
      <Widget size="md" tone="pink" icon={Palmtree} title="Ferie residue" value={14} label="giorni" onAction={() => {}} />
    </div>
  ),
};

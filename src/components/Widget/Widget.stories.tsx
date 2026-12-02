import type { Meta, StoryObj } from '@storybook/react-vite';
import { CalendarClock, Hourglass, Palmtree, TrendingUp } from 'lucide-react';
import { fn } from 'storybook/test';
import { devDocs } from '../../storybook/devDocs';
import { ABSENCE_TYPES, type AbsenceType } from '../AbsenceChip/absences';
import { Widget, type WidgetSize, type WidgetTone } from './Widget';

const TONES: WidgetTone[] = ['neutral', 'warning', 'success', 'danger', 'info', 'blue', 'yellow', 'purple', 'teal', 'orange', 'pink', 'gray'];
const FIGMA_TONES = TONES.slice(0, 5);
const SIZES: WidgetSize[] = ['sm', 'md'];

interface Args { size: WidgetSize; tone: WidgetTone; title: string; value: string; label: string; interactive: boolean; onClick: () => void }

const meta = {
  title: 'Componenti/Dati e contenuti/Widget',
  args: { size: 'sm', tone: 'neutral', title: 'Titolo', value: '12', label: 'descrizione', interactive: true, onClick: fn() },
  argTypes: {
    size: { name: 'Size', control: { type: 'inline-radio' }, options: SIZES },
    tone: { name: 'Tone', control: { type: 'select' }, options: TONES },
    title: { name: 'Title', description: 'Solo nella taglia md.', control: 'text', if: { arg: 'size', eq: 'md' } },
    value: { name: 'Value', control: 'text' },
    label: { name: 'Label', control: 'text' },
    interactive: { name: 'Interactive', description: 'Con click il widget è un bottone su tutta la superficie e mostra la freccia; senza è statico.', control: 'boolean' },
    onClick: { table: { disable: true } },
  },
  parameters: {
    devDocs: devDocs(
      [
        ['size', 'Taglia (Figma: Size): `sm` (predefinita, in riga) o `md` (con titolo e numero grande).'],
        ['tone', 'Tono (Figma: Tone): neutral (predefinito), warning, success, danger o info; in più i colori delle presenze (blue, yellow, purple, teal, orange, pink, gray) come nelle Absence Chip.'],
        ['icon', 'Icona Lucide nel riquadro a sinistra.'],
        ['value, label, title', 'Valore in evidenza, descrizione sotto (o accanto) e titolo (solo md).'],
        ['onClick', 'Rende interattivo tutto il widget, che diventa un bottone: hover con ombra leggera, focus attorno al widget e freccia a destra (decorativa). Senza `onClick` né `href` il widget è statico e la freccia non compare.'],
        ['href', 'Come `onClick`, ma il widget è un link. Con un router si passa anche `onClick` e si chiama `event.preventDefault()` per cambiare pagina senza ricaricare.'],
        ['className, ...', 'Gli altri attributi del `<div>`.'],
      ],
      `<Widget size="md" tone="warning" icon={CalendarClock} title="Da giustificare" value={2} label="giorni" onClick={openList} />`,
    ),
    docs: { description: { component: 'Riepilogo con un numero in evidenza (Figma: **Widget**), per esempio "Da giustificare", "Richieste in attesa" o "Ferie residue". Taglia **sm** in riga e **md** con titolo e numero grande; cinque toni che colorano il riquadro dell\'icona. L\'azione a destra è un Icon Button con la freccia.\n\n' +
          '### Larghezza\n\n' +
          'Il Widget ha una **larghezza fissa di 240 px**, come in Figma: non si adatta al contenitore.\n\n' +
          '- **Nella pagina** i widget si dispongono uno accanto all\'altro con 24 px di spazio e vanno a capo quando non c\'è più posto. Non seguono le colonne della griglia.\n' +
          '- **La descrizione** sta su una riga. Se è lunga va a capo e il widget cresce in altezza: si evita scrivendo testi brevi (per esempio "ferie residue").\n' +
          '- **Il raggio è 16 px** (token xl) nel widget small, con padding 12 px.\n\n' +
          'Nelle storie il Widget sta in un riquadro largo 240 px.' } },
  },
  render: a => <Widget size={a.size} tone={a.tone} icon={TrendingUp} title={a.title} value={a.value} label={a.label} onClick={a.interactive ? a.onClick : undefined} />,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { decorators: [Story => <div style={{ width: 240 }}><Story /></div>] };

/** Le due taglie in tutti i toni. */
export const Toni: Story = {
  tags: ['!dev'],
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 240px)', gap: 16, alignItems: 'start' }}>
      {SIZES.flatMap(size => FIGMA_TONES.map(tone => <Widget key={`${size}-${tone}`} size={size} tone={tone} icon={TrendingUp} title="Titolo" value="12" label="descrizione" onClick={() => {}} />))}
    </div>
  ),
};

/** Le presenze, con gli stessi colori e icone delle Absence Chip (per esempio le ferie in rosa). */
export const Presenze: Story = {
  tags: ['!dev'],
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 240px)', gap: 16, alignItems: 'start' }}>
      {(Object.keys(ABSENCE_TYPES) as AbsenceType[]).map(t => (
        <Widget key={t} size="md" tone={ABSENCE_TYPES[t].color} icon={ABSENCE_TYPES[t].icon} title={ABSENCE_TYPES[t].label} value={t === 'ferie' ? 14 : 3} label="giorni" onClick={() => {}} />
      ))}
      {(Object.keys(ABSENCE_TYPES) as AbsenceType[]).map(t => (
        <Widget key={`sm-${t}`} tone={ABSENCE_TYPES[t].color} icon={ABSENCE_TYPES[t].icon} value={t === 'ferie' ? 14 : 3} label={ABSENCE_TYPES[t].label} onClick={() => {}} />
      ))}
    </div>
  ),
};

/** Come nel calendario del dipendente. */
export const Esempio: Story = {
  tags: ['!dev'],
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 240px)', gap: 16, alignItems: 'start' }}>
      <Widget size="md" tone="yellow" icon={CalendarClock} title="Da giustificare" value={2} label="giorni" onClick={() => {}} />
      <Widget size="md" tone="info" icon={Hourglass} title="Richieste in attesa" value={1} label="richiesta" onClick={() => {}} />
      <Widget size="md" tone="pink" icon={Palmtree} title="Ferie residue" value={14} label="giorni" onClick={() => {}} />
    </div>
  ),
};

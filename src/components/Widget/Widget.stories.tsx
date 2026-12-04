import type { Meta, StoryObj } from '@storybook/react-vite';
import { CalendarClock, Hourglass, Palmtree, Timer } from 'lucide-react';
import { fn } from 'storybook/test';
import { devDocs } from '../../storybook/devDocs';
import { ABSENCE_TYPES, type AbsenceType } from '../AbsenceChip/absences';
import { Widget, type WidgetTone } from './Widget';

const TONES: WidgetTone[] = ['neutral', 'warning', 'success', 'danger', 'info', 'blue', 'yellow', 'purple', 'teal', 'orange', 'pink', 'gray'];

interface Args { tone: WidgetTone; title: string; description: string; value: string; unit: string; interactive: boolean; onClick: () => void }

const meta = {
  title: 'Componenti/Dati e contenuti/Widget',
  args: { tone: 'purple', title: 'ROL residui', description: '56 h maturati', value: '32', unit: 'h', interactive: false, onClick: fn() },
  argTypes: {
    tone: { name: 'Tone', control: { type: 'select' }, options: TONES },
    title: { name: 'Title', control: 'text' },
    description: { name: 'Description', control: 'text' },
    value: { name: 'Value', control: 'text' },
    unit: { name: 'Unit', description: 'Unità accanto alla cifra, più piccola (h, gg…).', control: 'text' },
    interactive: { name: 'Interactive', description: 'Con click il widget è un bottone su tutta la superficie, con ombra in hover; senza è statico.', control: 'boolean' },
    onClick: { table: { disable: true } },
  },
  parameters: {
    devDocs: devDocs(
      [
        ['tone', 'Tono: neutral (predefinito), warning, success, danger o info; in più i colori delle presenze (blue, yellow, purple, teal, orange, pink, gray) come nelle Absence Chip. Colora solo il riquadro dell\'icona.'],
        ['icon', 'Icona Lucide nel riquadro a sinistra.'],
        ['title, description', 'Titolo e descrizione sotto, su una riga.'],
        ['value, unit', 'Cifra grande a destra e unità accanto, più piccola. Un numero negativo si scrive con il segno meno (`value={-4}` mostra −4).'],
        ['onClick', 'Rende interattivo tutto il widget, che diventa un bottone: hover con ombra leggera e focus attorno al widget. Senza `onClick` né `href` il widget è statico.'],
        ['href', 'Come `onClick`, ma il widget è un link. Con un router si passa anche `onClick` e si chiama `event.preventDefault()` per cambiare pagina senza ricaricare.'],
        ['className, ...', 'Gli altri attributi del `<div>`.'],
      ],
      `<Widget tone="purple" icon={Timer} title="ROL residui" description="56 h maturati" value={32} unit="h" />`,
    ),
    docs: { description: { component: 'Riepilogo con una cifra in evidenza, per esempio "ROL residui", "Ferie residue" o "Da giustificare". **Un solo layout**: icona a sinistra, titolo e descrizione al centro, cifra grande a destra; il tono colora il riquadro dell\'icona.\n\n' +
          '### Misure\n\n' +
          'Il Widget ha una **larghezza minima di 320 px** e un\'altezza di circa **66 px**: non si adatta al contenitore, ma si allunga (senza andare a capo) se titolo, descrizione o cifra hanno bisogno di più spazio. Nella pagina i widget si dispongono uno accanto all\'altro e vanno a capo quando non c\'è più posto.\n\n' +
          '### Testi\n\n' +
          'Titolo e descrizione stanno su una riga: se sono lunghi il widget cresce in altezza, quindi meglio testi brevi.\n\n' +
          '### Saldo negativo\n\n' +
          'Un residuo negativo si mostra solo con il segno meno (−4 h): niente colore diverso e nessun testo in più.' } },
  },
  render: a => <Widget tone={a.tone} icon={Timer} title={a.title} description={a.description} value={a.value} unit={a.unit || undefined} onClick={a.interactive ? a.onClick : undefined} />,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** I toni di Figma: cambia solo il riquadro dell'icona. */
export const Toni: Story = {
  tags: ['!dev'],
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 320px)', gap: 16, alignItems: 'start' }}>
      {TONES.slice(0, 5).map(tone => <Widget key={tone} tone={tone} icon={Timer} title="Titolo" description="descrizione" value={12} unit="h" />)}
    </div>
  ),
};

/** Le presenze, con gli stessi colori e icone delle Absence Chip. */
export const Presenze: Story = {
  tags: ['!dev'],
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 320px)', gap: 16, alignItems: 'start' }}>
      {(Object.keys(ABSENCE_TYPES) as AbsenceType[]).map(t => (
        <Widget key={t} tone={ABSENCE_TYPES[t].color} icon={ABSENCE_TYPES[t].icon} title={ABSENCE_TYPES[t].label} description="nell'anno" value={t === 'ferie' ? 14 : 3} unit="gg" />
      ))}
    </div>
  ),
};

/** Residui di ROL e ferie; il saldo negativo si mostra solo con il segno meno. */
export const Residui: Story = {
  tags: ['!dev'],
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 320px)', gap: 16, alignItems: 'start' }}>
      <Widget tone="purple" icon={Timer} title="ROL residui" description="56 h maturati" value={32} unit="h" />
      <Widget tone="pink" icon={Palmtree} title="Ferie residue" description="26 giorni maturati" value={14} unit="gg" />
      <Widget tone="purple" icon={Timer} title="ROL residui" description="56 h maturati" value={-4} unit="h" />
      <Widget tone="pink" icon={Palmtree} title="Ferie residue" description="26 giorni maturati" value={-2} unit="gg" />
    </div>
  ),
};

/** Interattivi: tutto il widget è un bottone o un link, con ombra in hover. */
export const Interattivi: Story = {
  tags: ['!dev'],
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 320px)', gap: 16, alignItems: 'start' }}>
      <Widget tone="yellow" icon={CalendarClock} title="Da giustificare" description="giorni" value={2} onClick={fn()} />
      <Widget tone="info" icon={Hourglass} title="In attesa" description="richieste" value={1} href="#richieste" onClick={e => e.preventDefault()} />
      <Widget tone="pink" icon={Palmtree} title="Ferie residue" description="giorni" value={14} onClick={fn()} />
    </div>
  ),
};

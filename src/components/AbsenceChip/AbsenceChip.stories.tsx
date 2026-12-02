import type { Meta, StoryObj } from '@storybook/react-vite';
import { devDocs } from '../../storybook/devDocs';
import { fn } from 'storybook/test';
import { AbsenceChip, type AbsenceChipKind, type AbsenceStatus } from './AbsenceChip';
import { ABSENCE_TYPES, type AbsenceType } from './absences';

const TYPES = Object.keys(ABSENCE_TYPES) as AbsenceType[];

interface Args {
  kind: AbsenceChipKind; type: AbsenceType; status: AbsenceStatus; hours: string; start: string; end: string;
  showTime: boolean; showStatus: boolean; onClick: () => void;
}

const meta = {
  title: 'Componenti/Calendario/Absence Chip',
  args: { kind: 'chip', type: 'sede', status: 'approved', hours: '', start: '09:00', end: '13:00', showTime: true, showStatus: true, onClick: fn() },
  argTypes: {
    kind: { name: 'Kind', description: 'Chip (riga compatta, per il mese) o block (versione espansa, per la settimana).', control: { type: 'inline-radio' }, options: ['chip', 'block'] },
    type: { name: 'Type', control: { type: 'select' }, options: TYPES },
    status: { name: 'State', description: 'Approvata, in attesa (tratteggiato) o rifiutata (titolo barrato e seconda riga).', control: { type: 'inline-radio' }, options: ['approved', 'pending', 'rejected'] },
    hours: { name: 'Hours', description: 'Chip: ore a destra, per esempio "14–16".', control: 'text', if: { arg: 'kind', eq: 'chip' } },
    start: { name: 'Start', control: 'text', if: { arg: 'kind', eq: 'block' } },
    end: { name: 'End', control: 'text', if: { arg: 'kind', eq: 'block' } },
    showTime: { name: 'Show time', control: 'boolean', if: { arg: 'kind', eq: 'block' } },
    showStatus: { name: 'Show status', control: 'boolean', if: { arg: 'kind', eq: 'block' } },
    onClick: { table: { disable: true } },
  },
  decorators: [Story => <div style={{ width: 200, height: 94 }}><Story /></div>],
  parameters: {
    devDocs: devDocs(
      [
        ['type', 'Tipo di presenza o assenza: sede, smart, malattia, permesso, ferie, trasferta o daGiustificare. Decide icona, colore ed etichetta.'],
        ['kind', 'Versione (Figma: Kind): `chip` (predefinita) o `block`, la versione espansa.'],
        ['status', 'approved (predefinito), pending (in attesa) o rejected (rifiutata).'],
        ['hours, reason', 'Chip: ore a destra (es. "14–16") e testo della seconda riga con `status="rejected"` (predefinito "Richiesta rifiutata").'],
        ['start, end, showTime, showStatus', 'Block: ora di inizio e di fine "HH:mm" (con entrambe compare "09:00 – 13:00") e visibilità della riga dell\'orario e di quella di stato.'],
        ['onClick', 'Chiamata al click.'],
        ['className, ...', 'Gli altri attributi del `<button>` (tranne `type`, che qui è il tipo di assenza).'],
      ],
      `<AbsenceChip type="permesso" hours="14–16" onClick={openAbsence} />
<AbsenceChip kind="block" type="smart" start="09:00" end="13:00" />`,
    ),
    docs: { description: { component: 'Presenze e assenze (Figma: **Absence Chip**), in due versioni. **Chip**: riga compatta con icona, etichetta e, per i permessi, le ore a destra; è quella del mese. **Block**: la versione espansa per le griglie orarie (vista settimanale), che prende l\'altezza del contenitore (48 px per ora) e ha orario e stato su righe sotto il titolo. Il tipo decide colore e icona: in sede, smart working, malattia, permesso, ferie, trasferta, da giustificare. Stato della richiesta: in attesa (pending) = bordo tratteggiato con la clessidra; rifiutata (rejected) = titolo barrato, icona di avviso rossa e la riga "Richiesta rifiutata". "Da giustificare" è giallo e senza sfondo, perché il giallo è della cella o della colonna del giorno non giustificato. Il chip non ha hover: il click è del giorno.' } },
  },
  render: a => (
    <AbsenceChip
      kind={a.kind}
      type={a.type}
      status={a.status}
      hours={a.kind === 'chip' ? a.hours || undefined : undefined}
      start={a.kind === 'block' ? a.start || undefined : undefined}
      end={a.kind === 'block' ? a.end || undefined : undefined}
      showTime={a.showTime}
      showStatus={a.showStatus}
      onClick={a.onClick}
    />
  ),
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Chip e block affiancati: tutti i tipi, con icona e colore fissati dal tipo. */
export const Tipi: Story = {
  tags: ['!dev'],
  decorators: [],
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: '220px 180px', gap: '8px 24px', alignItems: 'start' }}>
      {TYPES.flatMap(t => [
        <AbsenceChip key={`c-${t}`} type={t} hours={t === 'permesso' ? '14–16' : undefined} />,
        <div key={`b-${t}`} style={{ height: 94 }}><AbsenceChip kind="block" type={t} start="09:00" end="13:00" showTime={t !== 'daGiustificare' && t !== 'ferie'} /></div>,
      ])}
    </div>
  ),
};

/** Gli stati della richiesta: approvata, in attesa e rifiutata, nel chip e nel block. */
export const Stati: Story = {
  tags: ['!dev'],
  decorators: [],
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: '220px 180px', gap: '8px 24px', alignItems: 'start' }}>
      {(['approved', 'pending', 'rejected'] as const).flatMap(s => [
        <AbsenceChip key={`c-${s}`} type="permesso" hours="15–18" status={s} />,
        <div key={`b-${s}`} style={{ height: 94 }}><AbsenceChip kind="block" type="permesso" start="15:00" end="18:00" status={s} /></div>,
      ])}
      <div style={{ background: 'var(--kp-event-yellow-bg)', padding: 4, borderRadius: 8 }}><AbsenceChip type="daGiustificare" /></div>
      <div style={{ height: 94, background: 'var(--kp-event-yellow-bg)' }}><AbsenceChip kind="block" type="daGiustificare" /></div>
    </div>
  ),
};

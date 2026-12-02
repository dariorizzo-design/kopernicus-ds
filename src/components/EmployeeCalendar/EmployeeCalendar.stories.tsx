import type { Meta, StoryObj } from '@storybook/react-vite';
import { devDocs } from '../../storybook/devDocs';
import { fn } from 'storybook/test';
import { EmployeeCalendar, type Absence } from './EmployeeCalendar';

const ABSENCES: Absence[] = [
  { date: '2026-11-02', type: 'sede' },
  { date: '2026-11-03', type: 'sede' },
  { date: '2026-11-04', type: 'smart' },
  { date: '2026-11-09', type: 'ferie', status: 'rejected' },
  { date: '2026-11-10', type: 'sede' },
  { date: '2026-11-10', type: 'permesso', hours: '14–16' },
  { date: '2026-11-12', type: 'malattia' },
  { date: '2026-11-13', type: 'malattia' },
  { date: '2026-11-16', type: 'daGiustificare' },
  { date: '2026-11-18', type: 'trasferta' },
  { date: '2026-11-19', type: 'sede' },
  { date: '2026-11-23', type: 'ferie' },
  { date: '2026-11-24', type: 'daGiustificare' },
  { date: '2026-11-25', type: 'smart' },
  { date: '2026-11-25', type: 'permesso', hours: '15–18', status: 'pending' },
  { date: '2026-11-26', type: 'sede' },
  { date: '2026-11-30', type: 'ferie', status: 'rejected' },
];

interface Args { selectedDate: string; onDayClick: (d: string) => void }

const meta = {
  title: 'Componenti/Calendario/Employee Calendar',
  args: { selectedDate: '', onDayClick: fn() },
  argTypes: {
    selectedDate: { name: 'Selected day', description: 'Giorno selezionato a inizio (AAAA-MM-GG), per esempio 2026-11-12. Poi si seleziona e deseleziona cliccando un giorno.', control: 'text' },
    onDayClick: { table: { disable: true } },
  },
  parameters: {
    layout: 'padded',
    devDocs: devDocs(
      [
        ['absences', 'Assenze `{ date, type, hours?, start?, end?, status? }`: `type` è sede, smart, malattia, permesso, ferie, trasferta o daGiustificare; `hours` sono le ore del permesso nel chip ("14–16"); `status` è approved (predefinito), pending (in attesa) o rejected (rifiutata).'],
        ['holidays', 'Giorni festivi: una data ("AAAA-MM-GG") o `{ date, name }` con il nome della festività. Numero e nome in rosso, senza fondo rosso.'],
        ['overflow', 'Cosa fare se le assenze di un giorno non entrano nella tessera: `grow` (predefinito) la tessera si allunga; `more` la tessera prende l\'altezza che il contenitore le lascia, mostra almeno un chip e nasconde gli altri dietro "+N altri" (o "+N" accanto al numero se non c\'è posto sotto). Dai al calendario un contenitore con altezza e scorre solo se le righe scendono sotto 78 px.'],
        ['headerAction', 'Bottone d\'azione a destra nell\'intestazione, per esempio `<Button size="sm" iconLeft={CalendarCheck}>Giustifica</Button>`.'],
        ['unjustifiedDays', 'Giorni non giustificati ("AAAA-MM-GG"), per esempio con una richiesta rifiutata: sfondo giallo. I giorni con un chip "Da giustificare" lo sono già.'],
        ['date, defaultDate, onDateChange', 'Mese mostrato, qualsiasi giorno del mese (controllato o iniziale) e funzione chiamata al cambio. Predefinito: oggi.'],
        ['selectedDate', 'Giorno selezionato ("AAAA-MM-GG"): bordo primary. Se lo passi lo decidi tu; altrimenti si seleziona al click (`defaultSelectedDate` per quello iniziale, `onSelectedDateChange` per saperlo).'],
        ['selectionMode, selectedDates, onSelectedDatesChange', 'Con `selectionMode="multiple"` ogni click aggiunge o toglie un giorno e Maiusc + click aggiunge l\'intervallo dall\'ultimo giorno cliccato. Si selezionano tutti i giorni non giustificati (passati o futuri, anche di un altro mese); un giorno già giustificato non entra nella selezione: senza selezione in corso il click chiama `onDetailRequest` (per mostrarne il dettaglio), mentre una selezione è in corso la sua cella non è interattiva. `selectedDates` (o `defaultSelectedDates`) è l\'elenco "AAAA-MM-GG"; mostra una Selection Bar quando non è vuoto.'],
        ['onDayClick', 'Chiamata con la data al click su un giorno (su tutta la tessera, non sui chip). Con questa funzione le tessere hanno cursore a mano e hover.'],
        ['today, locale', 'Data di oggi (predefinita: quella del computer) e lingua (predefinita: italiano).'],
      ],
      `<EmployeeCalendar
  absences={[{ date: '2026-11-24', type: 'ferie' }]}
  holidays={[{ date: '2026-12-08', name: 'Immacolata' }]}
  onDayClick={openDay}
/>`,
    ),
    docs: { description: { component: 'Calendario presenze del dipendente (Figma: **Employee calendar**): vista mensile, composto da Calendar Header (frecce, titolo e Oggi), Calendar Day Cell (aspetto tile) e Absence Chip. Sabato e domenica in grigio pieno, festivi con numero e nome in rosso, giorni non giustificati in giallo, giorni di altri mesi tenui. I chip hanno testo e icona da 16 px dai 1132 px di larghezza del calendario in su, 14 px sotto. Sotto gli 842 px mostrano solo l\'icona (il nome si legge al passaggio del mouse).' } },
  },
  render: a => <EmployeeCalendar key={a.selectedDate} absences={ABSENCES} holidays={[{ date: '2026-12-08', name: 'Immacolata' }, { date: '2026-11-01', name: 'Ognissanti' }, { date: '2026-11-27', name: 'Santo Patrono' }]} unjustifiedDays={['2026-11-09']} defaultSelectedDate={a.selectedDate || undefined} defaultDate="2026-11-26" today="2026-11-26" onDayClick={a.onDayClick} />,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Mobile: Story = {
  tags: ['!dev'], decorators: [Story => <div style={{ width: 375 }}><Story /></div>] };

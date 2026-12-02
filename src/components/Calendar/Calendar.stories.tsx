import type { Meta, StoryObj } from '@storybook/react-vite';
import { devDocs } from '../../storybook/devDocs';
import { fn } from 'storybook/test';
import { Calendar, type CalendarEvent, type CalendarView } from './Calendar';

const TODAY = '2026-11-26';
const EVENTS: CalendarEvent[] = [
  { id: '1', title: 'Riunione di team', date: '2026-11-23', start: '09:30', end: '10:30', color: 'blue', subtitle: 'Sala conferenze' },
  { id: '2', title: 'Colloquio', date: '2026-11-24', start: '11:00', end: '12:00', color: 'purple', subtitle: 'Sala Blu' },
  { id: '3', title: 'Formazione sicurezza', date: '2026-11-25', start: '14:00', end: '17:00', color: 'green', subtitle: 'Aula 2' },
  { id: '4', title: 'Stand-up', date: '2026-11-26', start: '09:00', end: '09:30', color: 'teal', subtitle: 'Online' },
  { id: '5', title: 'Revisione budget', date: '2026-11-26', start: '09:15', end: '10:30', color: 'red', subtitle: 'Ufficio' },
  { id: '6', title: 'Pranzo con il cliente', date: '2026-11-26', start: '12:30', end: '14:00', color: 'yellow', subtitle: 'Ristorante' },
  { id: '7', title: 'Chiusura uffici', date: '2026-11-26', allDay: true, color: 'yellow' },
  { id: '8', title: 'Demo prodotto', date: '2026-11-26', start: '16:00', end: '17:00', color: 'blue' },
  { id: '9', title: 'Consegna report', date: '2026-11-27', start: '10:00', color: 'purple' },
  { id: '10', title: 'Ferie Marco', date: '2026-11-30', allDay: true, color: 'green' },
  { id: '11', title: 'Planning dicembre', date: '2026-12-01', start: '10:00', end: '11:30', color: 'blue' },
];
const HOLIDAYS = [{ date: '2026-11-01', name: 'Ognissanti' }, { date: '2026-12-08', name: 'Immacolata' }, { date: '2026-12-25', name: 'Natale' }, { date: '2026-12-26', name: 'Santo Stefano' }, '2026-01-01', '2026-01-06', '2026-04-05', '2026-04-06', '2026-04-25', '2026-05-01', '2026-06-02', '2026-08-15'];
const VIEWS: CalendarView[] = ['day', 'week', 'month', 'year'];

interface Args { view: CalendarView; selectedDate: string; onEventClick: (e: CalendarEvent) => void; onDayClick: (d: string) => void }

const meta = {
  title: 'Componenti/Calendario/Calendar',
  args: { view: 'month', selectedDate: '', onEventClick: fn(), onDayClick: fn() },
  argTypes: {
    view: { name: 'View', control: { type: 'inline-radio' }, options: VIEWS },
    selectedDate: { name: 'Selected day', description: 'Giorno selezionato a inizio (AAAA-MM-GG), per esempio 2026-11-26. Poi si seleziona e deseleziona cliccando un giorno.', control: 'text' },
    onEventClick: { table: { disable: true } },
    onDayClick: { table: { disable: true } },
  },
  parameters: {
    layout: 'padded',
    devDocs: devDocs(
      [
        ['events', 'Eventi `{ id, title, date, start?, end?, allDay?, subtitle?, color? }`. Durano un solo giorno; senza `start` (o con `allDay`) stanno in "Tutto il giorno".'],
        ['view, defaultView, onViewChange', 'Vista mostrata (controllata o iniziale) e funzione chiamata al cambio.'],
        ['date, defaultDate, onDateChange', 'Giorno mostrato (controllato o iniziale) e funzione chiamata quando cambia.'],
        ['onEventClick, onDayClick', 'Chiamate al click su un evento o su un giorno. Con `onDayClick` le celle del mese hanno cursore a mano e hover.'],
        ['selectedDate', 'Giorno selezionato nel mese ("AAAA-MM-GG"): bordo primary. Se lo passi lo decidi tu; altrimenti si seleziona al click (`defaultSelectedDate` per quello iniziale, `onSelectedDateChange` per saperlo).'],
        ['maxEventsPerDay', 'Eventi per cella nel mese prima di "+N altri" (predefinito 3).'],
        ['startHour, endHour', 'Prima e ultima ora mostrate nelle viste giorno e settimana (predefinite 7 e 20). Gli eventi fuori da questa finestra non compaiono.'],
        ['now', 'Ora attuale "HH:mm" per la linea rossa (predefinita: l\'ora del computer, aggiornata ogni minuto).'],
        ['holidays', 'Giorni festivi ("AAAA-MM-GG" o `{ date, name }`): numero in rosso nell\'anno e cella rossa nel mese.'],
        ['today, locale', 'Data di oggi (predefinita: quella del computer) e lingua (predefinita: italiano).'],
      ],
      `<Calendar
  events={events}
  defaultView="week"
  onEventClick={openEvent}
  onDayClick={openDay}
/>`,
    ),
    docs: { description: { component: 'Calendario completo (Figma: **Calendar**): è composto da Calendar Header, Calendar Day Cell ed Event Chip. Viste giorno, settimana, mese e anno (l\'anno ha 12 mesi in 4 colonne, con i festivi in rosso); l\'agenda c\'è solo nella versione mobile (calendario largo al massimo 640 px); settimana da lunedì, dalle 07:00 alle 20:00 con ora alta 48 px, linea rossa dell\'ora attuale, colonne grigie per il weekend ed eventi sovrapposti affiancati. Gli eventi a ore di giorno e settimana sono Event Chip di tipo block (sfondo tenue, barra colorata a sinistra), quelli di tutto il giorno di tipo all-day (fondo pieno rosso); nel mese sono righe con pallino, orario e titolo (tipo dot). Su mobile il mese mostra solo i puntini colorati. Su schermi stretti il mese mostra puntini colorati al posto delle etichette. Proprietà allineate al componente Figma (View).' } },
  },
  render: a => <Calendar key={a.view + a.selectedDate} events={EVENTS} defaultView={a.view} defaultDate={TODAY} today={TODAY} holidays={HOLIDAYS} now="10:24" defaultSelectedDate={a.selectedDate || undefined} onEventClick={a.onEventClick} onDayClick={a.onDayClick} />,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Settimana: Story = { tags: ['!dev'], args: { view: 'week' } };
export const Giorno: Story = { tags: ['!dev'], args: { view: 'day' } };
export const Anno: Story = { tags: ['!dev'], args: { view: 'year' } };
/** L'agenda c'è solo nella versione mobile (calendario largo al massimo 640 px). */
export const Agenda: Story = { tags: ['!dev'], args: { view: 'agenda' }, decorators: [Story => <div style={{ width: 375 }}><Story /></div>] };

/** Larghezza di un telefono (fino a 640 px): il mese ha i puntini sotto i numeri e, sotto, gli eventi del giorno scelto. */
export const Mobile: Story = {
  tags: ['!dev'],
  decorators: [Story => <div style={{ width: 375 }}><Story /></div>],
};

/** Settimana su un telefono: titolo breve, gutter stretto e blocchi con il solo titolo, a capo. */
export const SettimanaMobile: Story = {
  tags: ['!dev'],
  args: { view: 'week' },
  decorators: [Story => <div style={{ width: 375 }}><Story /></div>],
};

/** Giorno su un telefono: titolo breve ("Gio 26 nov") e una sola colonna a tutta larghezza. */
export const GiornoMobile: Story = {
  tags: ['!dev'],
  args: { view: 'day' },
  decorators: [Story => <div style={{ width: 375 }}><Story /></div>],
};

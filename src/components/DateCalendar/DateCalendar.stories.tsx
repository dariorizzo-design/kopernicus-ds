import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { DateCalendar, type DateCalendarSelection, type DateCalendarView, type DateRange } from './DateCalendar';
import { devDocs } from '../../storybook/devDocs';

const TODAY = '2026-10-22';
const SINGLE = '2026-10-15';
const RANGE: DateRange = { start: '2026-10-12', end: '2026-10-18' };

interface Args {
  selection: DateCalendarSelection;
  view: DateCalendarView;
  onChange: (value: unknown) => void;
}

function View({ selection, view, onChange }: Args) {
  if (selection === 'multiple') return <DateCalendar key={`m-${view}`} selection="multiple" view={view} today={TODAY} defaultValue={[SINGLE, '2026-10-19', '2026-10-23']} onChange={onChange} />;
  return selection === 'range' ? (
    <DateCalendar key={`r-${view}`} selection="range" view={view} today={TODAY} defaultValue={RANGE} onChange={onChange} />
  ) : (
    <DateCalendar key={`s-${view}`} view={view} today={TODAY} defaultValue={SINGLE} onChange={onChange} />
  );
}

// Pannello Controls: le proprietà di Figma (Selection, View).
const meta = {
  title: 'Componenti/Form/Date Picker/Date Calendar',
  args: { selection: 'single', view: 'days', onChange: fn() },
  argTypes: {
    selection: { name: 'Selection', description: 'Un giorno (single), un intervallo (range) o più giorni anche non consecutivi (multiple).', control: { type: 'select' }, options: ['single', 'range', 'multiple'] },
    view: { name: 'View', description: 'Vista iniziale: giorni, mesi o anni. Il click sul titolo passa alla vista successiva.', control: { type: 'select' }, options: ['days', 'months', 'years'] },
    onChange: { table: { disable: true } },
  },
  render: args => <View {...args} />,
  parameters: {
    devDocs: devDocs(
      [
        ['value, defaultValue', 'Giorno scelto come `"AAAA-MM-GG"` (es. `"2026-10-15"`); con `selection="range"` un oggetto `{ start, end }`.'],
        ['onChange', 'Riceve il giorno scelto; con l\'intervallo riceve `{ start }` dopo il primo click e `{ start, end }` dopo il secondo.'],
        ['min, max', 'Prima e ultima data selezionabili ("AAAA-MM-GG"): i giorni fuori sono non selezionabili e la tastiera non ci arriva.'],
        ['isDateDisabled', 'Funzione che riceve una data e dice se non è selezionabile (es. festivi, giorni già giustificati).'],
        ['defaultMonth, today', 'Mese mostrato all\'inizio se non c\'è un valore; data di oggi (predefinita: quella del computer).'],
        ['locale', 'Lingua di mesi e giorni (predefinita `it-IT`; la settimana inizia sempre di lunedì).'],
        ['autoFocus, onKeyDown', 'Usati dal Date Picker: focus sul giorno attivo all\'apertura, Esc per chiudere.'],
      ],
      `<DateCalendar defaultValue="2026-10-15" min="2026-01-01" onChange={giorno => setGiorno(giorno)} />

<DateCalendar selection="range" value={periodo} onChange={setPeriodo} />`,
    ),
    docs: {
      description: {
        component:
          'Calendario del DS (Figma: **Calendar**, con le celle **Day Cell**): vista giorni, mesi e anni; scelta di un giorno o di un intervallo. Settimana da lunedì, nomi in italiano. ' +
          'Tastiera: frecce tra i giorni, Pagina su/giù per il mese (con Maiusc l\'anno), Home/End per inizio e fine settimana, Invio o Spazio per scegliere. ' +
          'Solo il giorno attivo è raggiungibile con Tab.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Le viste come in Figma: giorni (singolo e intervallo), mesi, anni. */
export const Viste: Story = {
  tags: ['!dev'],
  parameters: { layout: 'padded' },
  render: args => (
    <div className="d-flex flex-wrap gap-4 align-items-start">
      <View {...args} selection="single" view="days" />
      <View {...args} selection="range" view="days" />
      <View {...args} selection="single" view="months" />
      <View {...args} selection="single" view="years" />
    </div>
  ),
};

export const Limiti: Story = {
  tags: ['!dev'],
  name: 'Giorni non selezionabili',
  render: () => (
    <DateCalendar
      today={TODAY}
      defaultValue="2026-10-14"
      min="2026-10-05"
      max="2026-10-28"
      isDateDisabled={d => [0, 6].includes(new Date(d).getDay())}
    />
  ),
};

// ——— Test (non compaiono nell'elenco né nella pagina Docs) ———

export const TestMouse: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · scelta, oggi e cambio mese',
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const grid = canvas.getByRole('grid', { name: /Ottobre 2026/ });
    await expect(within(grid).getByRole('gridcell', { name: '15 ottobre 2026' })).toHaveAttribute('aria-selected', 'true');
    await expect(within(grid).getByRole('gridcell', { name: '22 ottobre 2026' })).toHaveAttribute('aria-current', 'date');
    await userEvent.click(within(grid).getByRole('gridcell', { name: '20 ottobre 2026' }));
    await expect(args.onChange).toHaveBeenLastCalledWith('2026-10-20');
    await userEvent.click(canvas.getByRole('button', { name: 'Mese successivo' }));
    await expect(canvas.getByRole('grid', { name: /Novembre 2026/ })).toBeInTheDocument();
    await expect(canvas.getAllByRole('columnheader').map(h => h.querySelector('.visually-hidden')?.textContent)).toEqual(['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica']);
  },
};

export const TestTastiera: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · tastiera',
  play: async ({ canvasElement, args, step }) => {
    const canvas = within(canvasElement);
    const cell = (name: string) => canvas.getByRole('gridcell', { name });
    await step('Solo il giorno scelto è raggiungibile con Tab', async () => {
      (document.activeElement as HTMLElement | null)?.blur();
      await userEvent.tab(); // Mese precedente
      await userEvent.tab(); // titolo
      await userEvent.tab(); // Mese successivo
      await userEvent.tab();
      await expect(cell('15 ottobre 2026')).toHaveFocus();
    });
    await step('Frecce, Home ed End', async () => {
      await userEvent.keyboard('{ArrowRight}');
      await expect(cell('16 ottobre 2026')).toHaveFocus();
      await userEvent.keyboard('{ArrowDown}');
      await expect(cell('23 ottobre 2026')).toHaveFocus();
      await userEvent.keyboard('{Home}');
      await expect(cell('19 ottobre 2026')).toHaveFocus(); // lunedì
      await userEvent.keyboard('{End}');
      await expect(cell('25 ottobre 2026')).toHaveFocus(); // domenica
    });
    await step('Pagina giù cambia mese, Invio sceglie', async () => {
      await userEvent.keyboard('{PageDown}');
      await expect(cell('25 novembre 2026')).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      await expect(args.onChange).toHaveBeenLastCalledWith('2026-11-25');
      await expect(cell('25 novembre 2026')).toHaveAttribute('aria-selected', 'true');
    });
  },
};

export const TestIntervallo: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · intervallo',
  args: { selection: 'range' },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const cell = (name: string) => canvas.getByRole('gridcell', { name });
    await expect(cell('15 ottobre 2026')).toHaveClass('kp-day-in-range');
    await userEvent.click(cell('5 ottobre 2026'));
    await expect(args.onChange).toHaveBeenLastCalledWith({ start: '2026-10-05' });
    await userEvent.hover(cell('8 ottobre 2026'));
    await expect(cell('7 ottobre 2026')).toHaveClass('kp-day-in-range'); // anteprima mentre si sceglie la fine
    await userEvent.click(cell('8 ottobre 2026'));
    await expect(args.onChange).toHaveBeenLastCalledWith({ start: '2026-10-05', end: '2026-10-08' });
    await expect(cell('5 ottobre 2026')).toHaveClass('kp-day-range-start');
    await expect(cell('8 ottobre 2026')).toHaveClass('kp-day-range-end');
  },
};

export const TestViste: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · mesi e anni',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /Ottobre 2026/ }));
    await expect(canvas.getByRole('gridcell', { name: 'ottobre 2026' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(canvas.getByRole('button', { name: /2026/ }));
    await expect(canvas.getByText('2020 – 2031')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('gridcell', { name: '2028' }));
    await userEvent.click(canvas.getByRole('gridcell', { name: 'marzo 2028' }));
    await expect(canvas.getByRole('grid', { name: /Marzo 2028/ })).toBeInTheDocument();
  },
};

export const TestLimiti: Story = {
  tags: ['!dev', '!autodocs'],
  name: 'Test · giorni non selezionabili',
  render: args => <DateCalendar today={TODAY} defaultValue="2026-10-14" min="2026-10-05" isDateDisabled={d => d === '2026-10-16'} onChange={args.onChange} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const disabled = canvas.getByRole('gridcell', { name: '16 ottobre 2026' });
    await expect(disabled).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(disabled);
    await userEvent.click(canvas.getByRole('gridcell', { name: '2 ottobre 2026' })); // prima del minimo
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

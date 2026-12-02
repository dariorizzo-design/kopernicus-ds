import type { Meta, StoryObj } from '@storybook/react-vite';
import { devDocs } from '../../storybook/devDocs';
import { fn } from 'storybook/test';
import { CalendarDayCell, type CalendarDayCellAppearance } from './CalendarDayCell';
import { EventChip } from '../EventChip/EventChip';
import { AbsenceChip } from '../AbsenceChip/AbsenceChip';

interface Args {
  appearance: CalendarDayCellAppearance;
  today: boolean; weekend: boolean; holiday: boolean; holidayName: string; unjustified: boolean; outside: boolean; hover: boolean; selected: boolean; disabled: boolean;
  showEvent: boolean; showAbsence: boolean;
  onDayClick: (d: string) => void;
}

// Le proprietà sono quelle di Figma (Appearance + gli stati); la cella va dentro una griglia ARIA.
const meta = {
  title: 'Componenti/Calendario/Calendar Day Cell',
  args: { appearance: 'tile', today: false, weekend: false, holiday: false, holidayName: 'Ognissanti', unjustified: false, outside: false, hover: false, selected: false, disabled: false, showEvent: true, showAbsence: false, onDayClick: fn() },
  argTypes: {
    appearance: { name: 'Appearance', control: { type: 'inline-radio' }, options: ['grid', 'tile'] },
    today: { name: 'State: today', control: 'boolean' },
    weekend: { name: 'State: weekend', control: 'boolean' },
    holiday: { name: 'State: holiday', control: 'boolean' },
    holidayName: { name: 'Holiday name', control: 'text' },
    unjustified: { name: 'State: unjustified', control: 'boolean' },
    outside: { name: 'State: outside', control: 'boolean' },
    hover: { name: 'State: hover', description: 'Forza l\'aspetto hover. Con onDayClick la cella ha già l\'hover vero al passaggio del mouse.', control: 'boolean' },
    selected: { name: 'State: selected', control: 'boolean' },
    disabled: { name: 'State: disabled', control: 'boolean' },
    showEvent: { name: 'Show Event', control: 'boolean' },
    showAbsence: { name: 'Show Absence', control: 'boolean' },
    onDayClick: { table: { disable: true } },
  },
  parameters: {
    devDocs: devDocs(
      [
        ['date', 'Giorno della cella ("AAAA-MM-GG"): è anche il nome accessibile del numero.'],
        ['children', 'Contenuto sotto il numero: Event Chip, Absence Chip, puntini, "+N altri".'],
        ['onDayClick', 'Chiamata con la data al click sul giorno (su tutta la cella, non sui chip). Con questa funzione la cella è interattiva: cursore a mano e hover. Il numero resta un bottone, raggiungibile con Tab.'],
        ['selected, hover', 'Selezionato (bordo primary) e hover forzato. Senza `selected` la cella si seleziona da sola al click (`defaultSelected` per quello iniziale); con `selected` lo decidi tu.'],
        ['holidayName', 'Nome della festività accanto al numero (con `holiday`); sotto i 640 px si nasconde ma resta nel nome accessibile.'],
        ['locale', 'Lingua del nome accessibile (predefinita: italiano).'],
        ['className', 'Classe CSS in più.'],
      ],
      `<CalendarDayCell date="2026-11-26" appearance="tile" today onDayClick={openDay}>
  <EventChip title="Riunione" time="09:30" />
</CalendarDayCell>`,
    ),
    docs: { description: { component: 'Cella di un giorno (Figma: **Calendar Day Cell**): numero e contenuto. Due aspetti: `grid` per il calendario del mese, `tile` per le presenze (tessera arrotondata). Stati: today, weekend, holiday (sfondo rosso chiaro, numero e nome della festività in rosso), unjustified (giallo: giorno da giustificare o con richiesta rifiutata), outside, selected, disabled. Va dentro una griglia ARIA (`role="grid"`, `role="row"`), come fanno Calendar ed Employee Calendar. Se più stati si sommano, lo sfondo segue l\'ordine: altro mese, non giustificato, festivo, weekend.' } },
  },
  render: a => (
    <div key={String(a.selected)} role="grid" aria-label="Esempio" style={{ width: 160 }}><div role="row">
    <CalendarDayCell date="2026-11-26" appearance={a.appearance} today={a.today} weekend={a.weekend} holiday={a.holiday} holidayName={a.holiday ? a.holidayName : undefined} unjustified={a.unjustified} outside={a.outside} hover={a.hover} defaultSelected={a.selected} disabled={a.disabled} onDayClick={a.onDayClick}>
      {a.showEvent && <EventChip title="Riunione" time="09:30" />}
      {a.showAbsence && <AbsenceChip type="sede" />}
    </CalendarDayCell>
    </div></div>
  ),
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Tutti gli stati affiancati, nei due aspetti. */
export const Stati: Story = {
  tags: ['!dev'],
  render: () => {
    const states = [{}, { today: true }, { weekend: true }, { holiday: true, holidayName: 'Festa' }, { unjustified: true }, { outside: true }, { hover: true }, { selected: true }, { disabled: true }];
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {(['grid', 'tile'] as const).map(appearance => (
          <div key={appearance} role="grid" aria-label={appearance}>
            <div role="row" style={{ display: 'grid', gridTemplateColumns: 'repeat(9, 130px)', gap: appearance === 'tile' ? 4 : 0 }}>
              {states.map((s, i) => (
                <CalendarDayCell key={i} date={`2026-11-${String(10 + i).padStart(2, '0')}`} appearance={appearance} {...s}>
                  <EventChip title="Evento" />
                </CalendarDayCell>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  },
};

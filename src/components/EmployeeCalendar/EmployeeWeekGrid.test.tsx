// Test con stili veri: la griglia oraria settimanale del calendario presenze (non ancora usata dall'Employee Calendar).
import { afterEach, expect, test } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { EmployeeWeekGrid, type EmployeeWeekGridProps } from './EmployeeWeekGrid';
import '../../styles';

const DAYS = ['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29'];

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(props: Partial<EmployeeWeekGridProps> = {}) {
  host = document.createElement('div');
  host.style.width = '900px';
  host.className = 'kp-emp-cal';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<div role="grid"><EmployeeWeekGrid days={DAYS} absences={[]} holidayNames={new Map()} unjustified={new Set()} today="2026-11-26" now="10:24" locale="it-IT" {...props} /></div>));
  return host;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
});
const css = (el: Element) => getComputedStyle(el);

test('settimana: blocchi alti come la durata, colonne grigie, giorno giallo, festività rossa e linea dell\'ora', async () => {
  const el = await mount({
    holidayNames: new Map([['2026-11-27', 'Santo Patrono']]),
    unjustified: new Set(['2026-11-24']),
    absences: [
      { date: '2026-11-24', type: 'daGiustificare' },
      { date: '2026-11-26', type: 'smart', start: '09:00', end: '13:00' },
      { date: '2026-11-26', type: 'permesso', start: '15:00', end: '18:00', status: 'pending' },
    ],
  });
  const cols = [...el.querySelectorAll<HTMLElement>('.kp-emp-week__col')];
  // Giovedì (oggi): smart working 09:00-13:00 = 4 ore da 48 px meno 4 px, a 2 px sopra la linea delle 09:00 (96 px)
  const blocks = [...cols[3].querySelectorAll<HTMLElement>('.kp-emp-week__placed')];
  expect(blocks).toHaveLength(2);
  expect(blocks[0].getBoundingClientRect().height).toBeCloseTo(188, 0);
  expect(blocks[0].getBoundingClientRect().top - cols[3].getBoundingClientRect().top).toBeCloseTo(98, 0);
  expect(blocks[0].textContent).toContain('09:00 – 13:00');
  expect(blocks[1].textContent).toContain('In attesa');
  expect(css(blocks[1].querySelector('.kp-absence-chip')!).borderTopStyle).toBe('dashed');
  // Linea dell'ora: 10:24 = 3,4 ore dalle 07:00
  const now = cols[3].querySelector<HTMLElement>('.kp-emp-week__now')!;
  expect(now.getBoundingClientRect().top + 1 - cols[3].getBoundingClientRect().top).toBeCloseTo(48 * 3.4, 0);
  expect(el.querySelectorAll('.kp-emp-week__now')).toHaveLength(1);
  // Giorno non giustificato: colonna gialla, blocco senza sfondo e testo "Nessuna presenza registrata"
  expect(css(cols[1]).backgroundColor).toBe('rgb(255, 243, 205)');
  expect(cols[1].textContent).toContain('Nessuna presenza registrata');
  expect(css(cols[1].querySelector('.kp-absence-chip')!).backgroundColor).toBe('rgba(0, 0, 0, 0)');
  // Weekend e festivo: colonna grigia; nome della festività rosso sotto il numero rosso
  for (const i of [4, 5, 6]) expect(css(cols[i]).backgroundColor).toBe('rgb(248, 249, 250)');
  expect(css(cols[0]).backgroundColor).toBe('rgba(0, 0, 0, 0)');
  const holiday = el.querySelector('.kp-emp-week__holiday-name')!;
  expect(holiday.textContent).toBe('Santo Patrono');
  expect(css(holiday).color).toBe('rgb(176, 42, 55)');
  expect(css(el.querySelector('.kp-emp-week__num-holiday')!).color).toBe('rgb(176, 42, 55)');
  // Oggi: numero bianco nel cerchio primary
  expect(css(el.querySelector('.kp-emp-week__num-today')!).backgroundColor).toBe('rgb(13, 110, 253)');
});

test('settimana: due assenze sovrapposte si dividono la larghezza della colonna', async () => {
  const el = await mount({
    absences: [
      { date: '2026-11-26', type: 'smart', start: '09:00', end: '13:00' },
      { date: '2026-11-26', type: 'permesso', start: '11:00', end: '12:00' },
    ],
  });
  const col = el.querySelectorAll<HTMLElement>('.kp-emp-week__col')[3];
  const [a, b] = [...col.querySelectorAll<HTMLElement>('.kp-emp-week__placed')].map(x => x.getBoundingClientRect());
  expect(a.width).toBeCloseTo(b.width, 0);
  expect(a.right).toBeLessThanOrEqual(b.left);
});


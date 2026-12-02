// Test con stili veri: mese, navigazione, cambio vista, eventi sovrapposti e altezza dell'ora (token calendar/hour-height).
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Calendar, type CalendarEvent } from './Calendar';
import { placeEvents } from './layout';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
const EVENTS: CalendarEvent[] = [
  { id: 'a', title: 'Uno', date: '2026-11-26', start: '09:00', end: '10:00' },
  { id: 'b', title: 'Due', date: '2026-11-26', start: '09:30', end: '10:30' },
  { id: 'c', title: 'Tre', date: '2026-11-26', start: '12:00', end: '13:00' },
  { id: 'd', title: 'Festa', date: '2026-11-26', allDay: true },
];
async function mount(props = {}) {
  host = document.createElement('div');
  host.style.width = '900px';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<Calendar events={EVENTS} today="2026-11-26" defaultDate="2026-11-26" {...props} />));
  return host;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
});

test('mese: titolo, 42 celle, oggi evidenziato, settimana da lunedì', async () => {
  const el = await mount();
  expect(el.querySelector('h2')!.textContent).toBe('Novembre 2026');
  expect(el.querySelectorAll('[role="gridcell"]')).toHaveLength(42);
  expect(el.querySelector('[aria-current="date"]')!.textContent).toBe('26');
  expect(el.querySelectorAll('[role="columnheader"]')[0].textContent!.toLowerCase()).toBe('lun');
});

test('Successivo e Precedente cambiano mese; Oggi torna a oggi', async () => {
  const el = await mount();
  await userEvent.click(el.querySelector('[aria-label="Successivo"]')!);
  expect(el.querySelector('h2')!.textContent).toBe('Dicembre 2026');
  await userEvent.click([...el.querySelectorAll('button')].find(b => b.textContent === 'Oggi')!);
  expect(el.querySelector('h2')!.textContent).toBe('Novembre 2026');
});

test('cambio vista: settimana mostra 7 colonne e 13 ore (07:00-20:00); anno 12 mesi', async () => {
  const el = await mount({ defaultView: 'week' });
  expect(el.querySelectorAll('.kp-calendar__time-col')).toHaveLength(7);
  expect(el.querySelectorAll('.kp-calendar__slot').length).toBe(7 * 13);
  expect(el.querySelector('.kp-calendar__slot')!.getBoundingClientRect().height).toBe(48);
  await userEvent.click(el.querySelector('[role="combobox"]')!);
  await userEvent.click([...document.querySelectorAll('[role="option"]')].find(o => o.textContent === 'Anno')!);
  expect(el.querySelectorAll('.kp-calendar__mini')).toHaveLength(12);
});

test('eventi sovrapposti stanno in due colonne, quello isolato a larghezza piena', () => {
  const placed = placeEvents(EVENTS.filter(e => e.id !== 'd'));
  expect(placed.map(p => [p.event.id, p.column, p.columns])).toEqual([['a', 0, 2], ['b', 1, 2], ['c', 0, 1]]);
});

test('vista giorno: evento "tutto il giorno" nella sua riga', async () => {
  const el = await mount({ defaultView: 'day' });
  expect(el.querySelector('.kp-calendar__allday')!.textContent).toContain('Festa');
});

test('agenda solo nella versione mobile: larga non è nelle viste e ripiega sul mese; stretta sì', async () => {
  const wide = await mount({ defaultView: 'agenda' });
  expect(wide.querySelector('.kp-calendar__agenda')).toBeNull();
  expect(wide.querySelector('.kp-calendar__month')).not.toBeNull();
  await userEvent.click(wide.querySelector('[role="combobox"]')!);
  expect([...document.querySelectorAll('[role="option"]')].map(o => o.textContent)).toEqual(['Giorno', 'Settimana', 'Mese', 'Anno']);
  await userEvent.keyboard('{Escape}');
  act(() => root?.unmount());
  host?.remove();
  host = document.createElement('div');
  host.style.width = '375px';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<Calendar events={EVENTS} today="2026-11-26" defaultDate="2026-11-26" defaultView="agenda" />));
  expect(host.querySelector('.kp-calendar__agenda')).not.toBeNull();
  await userEvent.click(host.querySelector('[role="combobox"]')!);
  expect([...document.querySelectorAll('[role="option"]')].map(o => o.textContent)).toContain('Agenda');
});

test('eventi di tutto il giorno: barra a fondo pieno rosso', async () => {
  const el = await mount({ defaultView: 'week' });
  const bar = el.querySelector<HTMLElement>('.kp-event-chip-kind-all-day')!;
  expect(bar.textContent).toBe('Festa');
  expect(getComputedStyle(bar).backgroundColor).toBe('rgb(220, 53, 69)');
});

test('mese mobile: iniziali dei giorni, puntini e "+N", elenco del giorno scelto che cambia al click', async () => {
  host = document.createElement('div');
  host.style.width = '375px';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<Calendar events={EVENTS} today="2026-11-26" defaultDate="2026-11-26" />));
  expect([...host.querySelectorAll('[role="columnheader"]')].map(h => h.textContent)).toEqual(['L', 'M', 'M', 'G', 'V', 'S', 'D']);
  const cell = (n: string) => [...host!.querySelectorAll<HTMLElement>('.kp-calendar__mday')].find(b => b.getAttribute('aria-label')!.startsWith(n + ' novembre'))!;
  // oggi: cerchio primary; 3 eventi a ore + 1 tutto il giorno = 4: due puntini e "+2"
  const today = cell('26');
  expect(getComputedStyle(today.querySelector('.kp-calendar__mnum')!).backgroundColor).toBe('rgb(13, 110, 253)');
  expect(today.querySelectorAll('.kp-calendar__mdot')).toHaveLength(2);
  expect(getComputedStyle(today.querySelector('.kp-calendar__mmore')!, '::after').content).toBe('"+2"');
  expect(getComputedStyle(today.querySelector('.kp-calendar__mdot')!).width).toBe('5px');
  // elenco del giorno scelto (oggi): titolo e Agenda Item
  expect(host.querySelector('.kp-calendar__mtitle')!.textContent).toBe('Giovedì 26 novembre');
  expect(host.querySelectorAll('.kp-agenda-item')).toHaveLength(4);
  // click su un altro giorno senza eventi
  await userEvent.click(cell('24'));
  expect(host.querySelector('.kp-calendar__mtitle')!.textContent).toBe('Martedì 24 novembre');
  expect(host.querySelectorAll('.kp-agenda-item')).toHaveLength(0);
  expect(host.querySelector('.kp-calendar__empty')!.textContent).toBe('Nessun evento.');
});

test('settimana mobile: titolo breve "23–29 nov", gutter di 40 px, oggi con il giorno in blu, titoli dei blocchi a capo', async () => {
  host = document.createElement('div');
  host.style.width = '375px';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<Calendar events={EVENTS} today="2026-11-26" defaultDate="2026-11-26" defaultView="week" now="10:00" />));
  expect(host.querySelector('h2')!.textContent).toBe('23–29 nov');
  expect(host.querySelector('.kp-calendar__time-body')!.firstElementChild!.getBoundingClientRect().width).toBe(40);
  expect(getComputedStyle(host.querySelector('.kp-calendar__weekday-today')!).color).toBe('rgb(10, 88, 202)');
  expect(getComputedStyle(host.querySelector('.kp-calendar__placed .kp-event-chip__title')!).whiteSpace).toBe('normal');
  expect(getComputedStyle(host.querySelector('.kp-calendar__hour:nth-child(2)')!).fontSize).toBe('14px');
});

test('giorno mobile: titolo "Gio 26 nov", una colonna a tutta larghezza; header mobile con Oggi e select a destra', async () => {
  host = document.createElement('div');
  host.style.width = '375px';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<Calendar events={EVENTS} today="2026-11-26" defaultDate="2026-11-26" defaultView="day" now="10:00" />));
  expect(host.querySelector('h2')!.textContent).toBe('Gio 26 nov');
  const col = host.querySelector('.kp-calendar__time-col')!.getBoundingClientRect();
  expect(col.width).toBeGreaterThan(300);
  // header: barra alta 51 px (padding 4/8/16), titolo a sinistra, poi Oggi e la select a destra
  const header = host.querySelector('.kp-cal-header')!;
  expect(getComputedStyle(header).paddingTop).toBe('4px');
  expect(getComputedStyle(header).paddingBottom).toBe('16px');
  expect(getComputedStyle(header).paddingLeft).toBe('8px');
  expect(header.getBoundingClientRect().height).toBeCloseTo(51, 0);
  const title = header.querySelector('h2')!.getBoundingClientRect();
  const today = [...header.querySelectorAll('button')].find(b => b.textContent === 'Oggi')!.getBoundingClientRect();
  const select = header.querySelector('[role="combobox"]')!.getBoundingClientRect();
  expect(today.left).toBeGreaterThan(title.right);
  expect(select.left).toBeGreaterThanOrEqual(today.right);
  expect(getComputedStyle(header.querySelector('h2')!).fontSize).toBe('16px');
});

test('mese mobile: 8 px tra l\'ultima riga e il divisore', async () => {
  host = document.createElement('div');
  host.style.width = '375px';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<Calendar events={EVENTS} today="2026-11-26" defaultDate="2026-11-26" />));
  const rows = host.querySelectorAll('.kp-calendar__mrow');
  const last = rows[rows.length - 1].getBoundingClientRect();
  const divider = host.querySelector('.kp-calendar__mdivider')!.getBoundingClientRect();
  expect(divider.top - last.bottom).toBe(8);
});

test('anno (Figma): 12 mesi, iniziali LMMGVSD, numeri alti 28, festivo rosso, oggi nel cerchio di 24 px, titoli tutti uguali', async () => {
  const el = await mount({ defaultView: 'year', holidays: ['2026-11-01', '2026-12-08'] });
  expect(el.querySelectorAll('.kp-calendar__mini')).toHaveLength(12);
  const nov = el.querySelectorAll('.kp-calendar__mini')[10];
  expect([...nov.querySelectorAll('.kp-calendar__mini-weekday')].map(w => w.textContent).join('')).toBe('LMMGVSD');
  expect(nov.querySelector('.kp-calendar__mini-day')!.getBoundingClientRect().height).toBeCloseTo(28, 0);
  expect(nov.querySelector('.kp-calendar__mini-weekday')!.getBoundingClientRect().height).toBeCloseTo(24, 0);
  const css = (e: Element) => getComputedStyle(e);
  const days = [...nov.querySelectorAll('.kp-calendar__mini-day')];
  expect(css(days[0]).color).toBe('rgb(176, 42, 55)'); // 1 novembre festivo
  const today = nov.querySelector('[aria-current="date"] .kp-calendar__mini-num')!;
  const r = today.getBoundingClientRect();
  expect([Math.round(r.width), Math.round(r.height)]).toEqual([24, 24]);
  expect(css(today).backgroundColor).toBe('rgb(13, 110, 253)');
  expect(css(nov.querySelector('.kp-calendar__mini-title')!).color).toBe('rgb(33, 37, 41)');
  expect(css(el.querySelectorAll('.kp-calendar__mini-title')[0]).color).toBe('rgb(33, 37, 41)');
});

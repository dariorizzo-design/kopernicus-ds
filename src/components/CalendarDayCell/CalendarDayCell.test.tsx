// Test con stili veri: stati della cella (oggi, weekend, festivo, altro mese, selezionato) come nel componente Figma.
import { afterEach, expect, test } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { CalendarDayCell, type CalendarDayCellProps } from './CalendarDayCell';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(props: Partial<CalendarDayCellProps> = {}) {
  host = document.createElement('div');
  host.style.width = '140px';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<div role="grid" aria-label="t"><div role="row"><CalendarDayCell date="2026-11-26" {...props} /></div></div>));
  return host.querySelector<HTMLElement>('[role="gridcell"]')!;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
});
const css = (el: Element) => getComputedStyle(el);

test('oggi, griglia: numero bianco nel cerchio primary, aria-current', async () => {
  const cell = await mount({ today: true });
  const num = cell.querySelector('button')!;
  expect(num.getAttribute('aria-current')).toBe('date');
  expect(css(num).color).toBe('rgb(255, 255, 255)');
  expect(css(num).backgroundColor).toBe('rgb(13, 110, 253)');
  expect(num.getBoundingClientRect().height).toBe(24);
});

test('oggi, tessera: numero nel cerchio primary con testo bianco', async () => {
  const cell = await mount({ today: true, appearance: 'tile' });
  const num = cell.querySelector('button')!;
  expect(css(num).color).toBe('rgb(255, 255, 255)');
  expect(css(num).backgroundColor).toBe('rgb(13, 110, 253)');
  expect(num.getBoundingClientRect().height).toBe(24);
});

test('griglia: weekend tertiary-bg, altro mese solo numero secondario (sfondo invariato)', async () => {
  const weekend = await mount({ weekend: true });
  expect(css(weekend).backgroundColor).toBe('rgb(248, 249, 250)');
  act(() => root?.unmount());
  host?.remove();
  const outside = await mount({ outside: true });
  expect(css(outside).backgroundColor).toBe('rgb(255, 255, 255)');
  expect(css(outside.querySelector('button')!).color).toBe('rgba(33, 37, 41, 0.75)');
});

test('tessera: raggio del token, weekend grigio pieno, festivo senza fondo rosso', async () => {
  const tile = await mount({ appearance: 'tile' });
  expect(css(tile).borderTopLeftRadius).toBe('8px');
  const weekend = await mount({ appearance: 'tile', weekend: true });
  expect(css(weekend).backgroundColor).toBe('rgb(233, 236, 239)');
  const holiday = await mount({ appearance: 'tile', holiday: true });
  expect(css(holiday).backgroundColor).toBe('rgb(255, 255, 255)');
  const holidayWeekend = await mount({ appearance: 'tile', holiday: true, weekend: true });
  expect(css(holidayWeekend).backgroundColor).toBe('rgb(233, 236, 239)');
  const holidayGrid = await mount({ appearance: 'grid', holiday: true });
  expect(css(holidayGrid).backgroundColor).toBe('rgb(248, 215, 218)'); // nella griglia il fondo resta rosso chiaro
});

test('altro mese, tessera: sfondo tenue e testo secondario, senza opacità', async () => {
  const cell = await mount({ outside: true, appearance: 'tile' });
  expect(css(cell).backgroundColor).toBe('rgb(248, 249, 250)');
  expect(css(cell).opacity).toBe('1');
});

test('nome accessibile con la data e "(festivo)"; disabilitata non si clicca', async () => {
  const cell = await mount({ holiday: true, disabled: true });
  const num = cell.querySelector('button')!;
  expect(num.getAttribute('aria-label')).toBe('26 novembre 2026 (festivo)');
  expect(num.disabled).toBe(true);
  expect(cell.getAttribute('aria-disabled')).toBe('true');
});

test('festivo (tessera): numero e nome della festività in rosso, senza fondo rosso', async () => {
  const cell = await mount({ appearance: 'tile', holiday: true, holidayName: 'Ognissanti' });
  expect(css(cell).backgroundColor).toBe('rgb(255, 255, 255)');
  expect(css(cell.querySelector('.kp-day-tile__num')!).color).toBe('rgb(176, 42, 55)');
  const label = cell.querySelector('.kp-day-tile__holiday-name')!;
  expect(label.textContent).toBe('Ognissanti');
  expect(css(label).color).toBe('rgb(176, 42, 55)');
  expect(cell.querySelector('button')!.getAttribute('aria-label')).toBe('26 novembre 2026 (Ognissanti)');
});

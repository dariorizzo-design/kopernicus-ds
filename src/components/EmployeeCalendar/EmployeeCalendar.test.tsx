// Test con stili veri: il calendario presenze, a vista mensile, e la sua navigazione.
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { EmployeeCalendar, type EmployeeCalendarProps } from './EmployeeCalendar';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(props: Partial<EmployeeCalendarProps> = {}) {
  host = document.createElement('div');
  host.style.width = '900px';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<EmployeeCalendar today="2026-11-26" absences={[{ date: '2026-11-26', type: 'ferie' }, { date: '2026-11-24', type: 'sede' }]} {...props} />));
  return host;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
});
const cells = (el: HTMLElement) => el.querySelectorAll('[role="gridcell"]');
const title = (el: HTMLElement) => el.querySelector('h2')!.textContent;
const next = (el: HTMLElement) => el.querySelector<HTMLElement>('[aria-label$="successivo"], [aria-label$="successiva"]')!;

test('di default mostra il mese: 42 tessere e titolo del mese', async () => {
  const el = await mount();
  expect(title(el)).toBe('Novembre 2026');
  expect(cells(el)).toHaveLength(42);
});

test('nessuna select della vista: solo il mese', async () => {
  const el = await mount();
  expect(el.querySelector('[role="combobox"]')).toBeNull();
});

test('le frecce cambiano mese e il titolo lo segue', async () => {
  const el = await mount();
  await userEvent.click(next(el));
  expect(title(el)).toBe('Dicembre 2026');
  expect(cells(el)).toHaveLength(42);
});

test('Oggi riporta al giorno corrente', async () => {
  const el = await mount();
  await userEvent.click(next(el));
  expect(title(el)).toBe('Dicembre 2026');
  await userEvent.click([...el.querySelectorAll('button')].find(b => b.textContent === 'Oggi')!);
  expect(title(el)).toBe('Novembre 2026');
});

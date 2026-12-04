// Test con mouse reale e stili veri: posizione del calendario e misure del campo.
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { composeStories } from '@storybook/react-vite';
import * as stories from './DatePicker.stories';
import { DatePicker } from './DatePicker';
import type { DateRange } from '../DateCalendar/DateCalendar';
import '../../styles';

const { Playground } = composeStories(stories);

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(node: React.ReactNode) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(node));
  return host;
}
afterEach(() => { act(() => root?.unmount()); host?.remove(); });
const nextFrame = () => act(() => new Promise(r => requestAnimationFrame(() => r(undefined))));

test('il calendario si apre 8 px sotto il campo, allineato a sinistra; il campo è alto 90 in md', async () => {
  const el = await mount(<Playground />);
  expect(el.querySelector('.kp-input-group-field')!.getBoundingClientRect().height).toBeCloseTo(90, 0);
  await userEvent.click(el.querySelector<HTMLInputElement>('.kp-field__control')!);
  await nextFrame();
  const group = el.querySelector('.kp-input-group')!.getBoundingClientRect();
  const calendar = el.querySelector('.kp-date-calendar')!.getBoundingClientRect();
  expect(Math.round(calendar.top - group.bottom)).toBe(8);
  // allineato al bordo sinistro del campo (o al destro, se a destra non c'è spazio nella finestra del test)
  expect([Math.round(group.left), Math.round(group.right)]).toContain(Math.round(calendar.left === group.left ? calendar.left : calendar.right));
});

test('il click fuori chiude il calendario', async () => {
  const el = await mount(<><Playground /><button type="button" className="fuori">Fuori</button></>);
  await userEvent.click(el.querySelector<HTMLInputElement>('.kp-field__control')!);
  expect(el.querySelector('[role="dialog"]')).not.toBeNull();
  await userEvent.click(el.querySelector<HTMLButtonElement>('.fuori')!);
  expect(el.querySelector('[role="dialog"]')).toBeNull();
});

test('largo quanto il contenuto: la data si legge intera e il campo non riempie il contenitore', async () => {
  const el = await mount(<><Playground /><Playground type="range" value="12/10/2026 – 18/10/2026" /></>);
  const [single, range] = [...el.querySelectorAll<HTMLInputElement>('.kp-field__control')];
  for (const input of [single, range]) expect(input.scrollWidth).toBeLessThanOrEqual(input.clientWidth); // testo intero
  const [g1, g2] = [...el.querySelectorAll('.kp-input-group')].map(g => g.getBoundingClientRect().width);
  expect(g1).toBeLessThan(200); // ~ 153 px in Figma
  expect(g2).toBeGreaterThan(g1);
  expect(g2).toBeLessThan(320);
});

test('range con allowSingle: un giorno solo o un intervallo, sempre con Conferma', async () => {
  const values: (DateRange | undefined)[] = [];
  const el = await mount(<DatePicker label="Date" type="range" allowSingle onChange={v => values.push(v)} today="2026-11-26" />);
  const input = el.querySelector<HTMLInputElement>('.kp-field__control')!;
  const day = (n: number) => el.querySelector<HTMLElement>(`[data-date="2026-11-${String(n).padStart(2, '0')}"]`)!;
  // Un giorno solo: scelto il primo, il campo mostra la data e il calendario resta aperto con "Conferma"
  await userEvent.click(input);
  await userEvent.click(day(10));
  await nextFrame();
  expect(input.value).toBe('10/11/2026');
  expect(el.querySelector('[role="dialog"]')).not.toBeNull();
  const confirm = el.querySelector<HTMLButtonElement>('.kp-date-calendar__footer button');
  expect(confirm?.textContent).toBe('Conferma');
  await userEvent.click(confirm!);
  expect(el.querySelector('[role="dialog"]')).toBeNull();
  expect(values.at(-1)).toEqual({ start: '2026-11-10' });
  // Un intervallo: il secondo giorno aggiorna il campo, ma si chiude solo con "Conferma"
  await userEvent.click(input);
  await nextFrame();
  await userEvent.click(day(12));
  await userEvent.click(day(14));
  expect(el.querySelector('[role="dialog"]')).not.toBeNull();
  expect(input.value).toBe('12/11/2026 – 14/11/2026');
  await userEvent.click(el.querySelector<HTMLButtonElement>('.kp-date-calendar__footer button')!);
  expect(el.querySelector('[role="dialog"]')).toBeNull();
  expect(values.at(-1)).toEqual({ start: '2026-11-12', end: '2026-11-14' });
});

test('range con allowSingle: lo stesso giorno due volte vale un giorno solo; senza allowSingle non c\'è il piede', async () => {
  const values: (DateRange | undefined)[] = [];
  const el = await mount(<DatePicker label="Date" type="range" allowSingle onChange={v => values.push(v)} today="2026-11-26" />);
  const input = el.querySelector<HTMLInputElement>('.kp-field__control')!;
  await userEvent.click(input);
  const d = () => el.querySelector<HTMLElement>('[data-date="2026-11-10"]')!;
  await userEvent.click(d());
  await userEvent.click(d());
  expect(values.at(-1)).toEqual({ start: '2026-11-10' });
  expect(input.value).toBe('10/11/2026');
  act(() => root!.unmount());
  host!.remove();
  const el2 = await mount(<DatePicker label="Date" type="range" today="2026-11-26" />);
  await userEvent.click(el2.querySelector<HTMLInputElement>('.kp-field__control')!);
  const first = el2.querySelector<HTMLElement>('[data-date="2026-11-10"]')!;
  await userEvent.click(first);
  expect(el2.querySelector('.kp-date-calendar__footer')).toBeNull();
});

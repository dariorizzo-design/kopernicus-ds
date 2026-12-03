// Test con mouse reale e stili veri: posizione del calendario e misure del campo.
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { composeStories } from '@storybook/react-vite';
import * as stories from './DatePicker.stories';
import { DatePicker } from './DatePicker';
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

test('più date (type multiple): il calendario resta aperto, ogni click aggiunge o toglie un giorno e il campo le elenca; le date si possono scrivere', async () => {
  const seen: string[][] = [];
  const el = await mount(<DatePicker type="multiple" label="Date" defaultValue={['2026-11-05']} today="2026-11-26" onChange={d => seen.push(d)} name="giorni" />);
  const input = el.querySelector<HTMLInputElement>('.kp-field__control')!;
  expect(input.value).toBe('05/11/2026');
  await userEvent.click(input);
  await nextFrame();
  const day = (iso: string) => document.querySelector<HTMLElement>(`[data-date="${iso}"]`)!;
  await userEvent.click(day('2026-11-12'));
  await userEvent.click(day('2026-11-03'));
  expect(seen.at(-1)).toEqual(['2026-11-03', '2026-11-05', '2026-11-12']);
  expect(input.value).toBe('03/11/2026, 05/11/2026, 12/11/2026');
  expect(document.querySelector('.kp-date-calendar')).not.toBeNull(); // ancora aperto
  await userEvent.click(day('2026-11-05')); // toglie
  expect(seen.at(-1)).toEqual(['2026-11-03', '2026-11-12']);
  expect([...el.querySelectorAll<HTMLInputElement>('input[type="hidden"][name="giorni"]')].map(i => i.value)).toEqual(['2026-11-03', '2026-11-12']);
  // Scritte a mano, separate da virgola
  await userEvent.clear(input);
  await userEvent.type(input, '10/11/2026, 11/11/2026');
  await userEvent.tab();
  expect(seen.at(-1)).toEqual(['2026-11-10', '2026-11-11']);
});

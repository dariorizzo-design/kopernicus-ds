// Test con gli stili veri: misure e colori come nei componenti Figma Calendar e Day Cell, e funzioni sulle date.
import { afterEach, expect, test } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { composeStories } from '@storybook/react-vite';
import * as stories from './DateCalendar.stories';
import { DateCalendar } from './DateCalendar';
import { addMonths, monthGrid, parseDMY, startOfWeek } from './dates';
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

test('misure come in Figma: pannello 286 × 338, celle 36 × 36, 4 px tra le righe, raggio 16', async () => {
  const el = await mount(<Playground />);
  const panel = el.querySelector('.kp-date-calendar')!.getBoundingClientRect();
  expect(Math.round(panel.width)).toBe(286);
  expect(Math.round(panel.height)).toBe(338);
  expect(getComputedStyle(el.querySelector('.kp-date-calendar')!).borderTopLeftRadius).toBe('16px');
  const [a, b] = [...el.querySelectorAll('[role="gridcell"]')].filter((_, i) => i % 7 === 0).map(c => c.getBoundingClientRect());
  expect([a.width, a.height]).toEqual([36, 36]);
  expect(Math.round(b.top - a.bottom)).toBe(4);
});

test('colori: scelto primary, oggi con bordo primary, in-range primary-bg-subtle', async () => {
  const el = await mount(<><Playground /><Playground selection="range" /></>);
  const [single, range] = [...el.querySelectorAll('.kp-date-calendar')];
  const s = getComputedStyle(single.querySelector('[data-date="2026-10-15"]')!);
  expect(s.backgroundColor).toBe('rgb(13, 110, 253)');
  expect(s.color).toBe('rgb(255, 255, 255)');
  expect(getComputedStyle(single.querySelector('[data-date="2026-10-22"]')!).boxShadow).toContain('rgb(13, 110, 253)');
  expect(getComputedStyle(range.querySelector('[data-date="2026-10-14"]')!).backgroundColor).toBe('rgb(207, 226, 255)');
  const start = getComputedStyle(range.querySelector('[data-date="2026-10-12"]')!);
  expect([start.borderTopLeftRadius, start.borderTopRightRadius]).toEqual(['8px', '0px']);
});

test('date: settimane da lunedì, mesi con giorni diversi, lettura di gg/mm/aaaa', () => {
  expect(startOfWeek('2026-10-15')).toBe('2026-10-12');
  expect(monthGrid('2026-10-15')[0][0]).toBe('2026-09-28');
  expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
  expect(parseDMY('15/10/2026')).toBe('2026-10-15');
  expect(parseDMY('5.3.26')).toBe('2026-03-05');
  expect(parseDMY('31/02/2026')).toBeUndefined();
});

test('più giorni (selection multiple): ogni click aggiunge o toglie un giorno, anche non consecutivo; i giorni disabilitati non si scelgono', async () => {
  const seen: string[][] = [];
  const el = await mount(<DateCalendar selection="multiple" today="2026-11-26" defaultMonth="2026-11-01" isDateDisabled={d => d === '2026-11-10'} onChange={d => seen.push(d)} />);
  const day = (iso: string) => el.querySelector<HTMLElement>(`[data-date="${iso}"]`)!;
  await act(async () => { day('2026-11-18').click(); });
  await act(async () => { day('2026-11-04').click(); });
  await act(async () => { day('2026-11-10').click(); }); // disabilitato
  expect(seen.at(-1)).toEqual(['2026-11-04', '2026-11-18']);
  expect(day('2026-11-04').getAttribute('aria-selected')).toBe('true');
  expect(day('2026-11-10').getAttribute('aria-selected')).toBe('false');
  expect(el.querySelector('[role="grid"]')!.getAttribute('aria-multiselectable')).toBe('true');
  await act(async () => { day('2026-11-04').click(); }); // toglie
  expect(seen.at(-1)).toEqual(['2026-11-18']);
});

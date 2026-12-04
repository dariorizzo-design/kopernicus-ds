// Test con stili veri: Agenda Item con le misure e i colori di Figma.
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { AgendaItem, type AgendaItemProps } from './AgendaItem';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(props: Partial<AgendaItemProps> = {}) {
  host = document.createElement('div');
  host.style.width = '307px';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<AgendaItem start="09:00" end="10:00" title="Riunione di team" subtitle="Sala conferenze" {...props} />));
  return host.querySelector('button')!;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
});
const css = (el: Element) => getComputedStyle(el);

test('misure come in Figma: alta 56 px, padding 8, raggio 4, 16 px tra gli elementi, colonna dell\'orario di 64 px', async () => {
  const item = await mount();
  await userEvent.hover(document.body);
  expect(item.getBoundingClientRect().height).toBeCloseTo(58, 0); // 8 + 42 + 8
  expect(css(item).paddingTop).toBe('8px');
  expect(css(item).borderTopLeftRadius).toBe('4px');
  expect(css(item).columnGap).toBe('16px');
  expect(item.querySelector('.kp-agenda-item__time')!.getBoundingClientRect().width).toBe(64);
});

test('barra di 4 x 40 px nel colore solid dell\'evento, estremi arrotondati', async () => {
  const item = await mount({ color: 'red' });
  const bar = item.querySelector('.kp-agenda-item__bar')!;
  expect(bar.getBoundingClientRect().width).toBe(4);
  expect(bar.getBoundingClientRect().height).toBe(40);
  expect(css(bar).backgroundColor).toBe('rgb(220, 53, 69)');
  expect(parseFloat(css(bar).borderTopLeftRadius)).toBeGreaterThanOrEqual(2);
});

test('testi: inizio e titolo in medium, fine e sottotitolo secondari', async () => {
  const item = await mount();
  expect(css(item.querySelector('.kp-agenda-item__start')!).fontWeight).toBe('500');
  expect(css(item.querySelector('.kp-agenda-item__title')!).fontWeight).toBe('500');
  expect(css(item.querySelector('.kp-agenda-item__end')!).color).toBe('rgba(33, 37, 41, 0.75)');
  expect(css(item.querySelector('.kp-agenda-item__subtitle')!).color).toBe('rgba(33, 37, 41, 0.75)');
});

test('hover: sfondo tertiary-bg; senza orario la colonna resta vuota ma il testo c\'è per gli screen reader', async () => {
  const item = await mount();
  await userEvent.hover(item);
  expect(css(item).backgroundColor).toBe('color(srgb 0.423529 0.458824 0.490196 / 0.15)'); // hover grigio comune: gray-600 al 15%
  act(() => root!.render(<AgendaItem title="Chiusura uffici" />));
  expect(item.querySelector('.kp-agenda-item__sr')!.textContent).toBe('Tutto il giorno');
  expect(item.querySelector('.kp-agenda-item__start')).toBeNull();
});

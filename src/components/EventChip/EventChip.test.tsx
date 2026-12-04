// Test con stili veri: i tre tipi dell'Event Chip (dot, block, all-day) con le misure e i colori di Figma, hover compreso.
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { EventChip, type EventChipProps } from './EventChip';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(props: Partial<EventChipProps> = {}) {
  host = document.createElement('div');
  host.style.width = '180px';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<EventChip title="Riunione di team" time="09:00" {...props} />));
  return host.querySelector('button')!;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
});
const css = (el: Element) => getComputedStyle(el);
const away = async () => {
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;right:0;bottom:0;width:20px;height:20px';
  document.body.appendChild(el);
  await userEvent.hover(el);
  el.remove();
};

test('senza kind è un dot', async () => {
  const chip = await mount();
  expect(chip.classList.contains('kp-event-chip-kind-dot')).toBe(true);
});

test('dot: riga alta 25 px, pallino 8 px nel colore solid, orario secondario e titolo medium, senza sfondo', async () => {
  const chip = await mount({ kind: 'dot' });
  await away();
  expect(chip.getBoundingClientRect().height).toBeCloseTo(25, 0);
  expect(css(chip).backgroundColor).toBe('rgba(0, 0, 0, 0)');
  const dot = chip.querySelector('.kp-event-chip__dot')!;
  expect(css(dot).width).toBe('8px');
  expect(css(dot).backgroundColor).toBe('rgb(13, 110, 253)');
  expect(css(chip.querySelector('.kp-event-chip__time')!).color).toBe('rgba(33, 37, 41, 0.75)');
  expect(css(chip.querySelector('.kp-event-chip__title')!).fontWeight).toBe('500');
  expect(css(chip.querySelector('.kp-event-chip__title')!).color).toBe('rgb(33, 37, 41)');
});

test('dot: hover con sfondo tertiary-bg; senza pallino con showDot false', async () => {
  const chip = await mount({ kind: 'dot' });
  await userEvent.hover(chip);
  expect(css(chip).backgroundColor).toBe('color(srgb 0.423529 0.458824 0.490196 / 0.15)'); // hover grigio comune: gray-600 al 15%
  act(() => root!.render(<EventChip kind="dot" showDot={false} title="Riunione di team" time="09:00" />));
  expect(chip.querySelector('.kp-event-chip__dot')).toBeNull();
});

test('block: sfondo tenue, barra di 2 px a sinistra, padding 8/4/8, titolo e orario su due righe', async () => {
  const chip = await mount({ kind: 'block' });
  await away();
  expect(css(chip).backgroundColor).toBe('rgb(207, 226, 255)');
  expect(css(chip).borderLeftWidth).toBe('2px');
  expect(css(chip).borderLeftColor).toBe('rgb(13, 110, 253)');
  expect(css(chip).borderTopWidth).toBe('0px');
  expect(css(chip).paddingTop).toBe('8px');
  expect(css(chip).paddingBottom).toBe('4px');
  expect(css(chip).paddingLeft).toBe('8px');
  expect(css(chip).color).toBe('rgb(5, 44, 101)');
  const title = chip.querySelector('.kp-event-chip__title')!.getBoundingClientRect();
  const time = chip.querySelector('.kp-event-chip__line')!.getBoundingClientRect();
  expect(time.top).toBeGreaterThanOrEqual(title.bottom - 1);
});

test('block: hover con bordo di 1 px sugli altri lati (2 px a sinistra)', async () => {
  const chip = await mount({ kind: 'block' });
  await userEvent.hover(chip);
  expect(css(chip).borderTopWidth).toBe('1px');
  expect(css(chip).borderTopColor).toBe('rgb(13, 110, 253)');
  expect(css(chip).borderLeftWidth).toBe('2px');
});

test('all-day: barra alta 25 px a fondo pieno con testo bianco; hover più scuro; niente orario', async () => {
  const chip = await mount({ kind: 'all-day' });
  await away();
  expect(chip.getBoundingClientRect().height).toBeCloseTo(25, 0);
  expect(css(chip).backgroundColor).toBe('rgb(13, 110, 253)');
  expect(css(chip).color).toBe('rgb(255, 255, 255)');
  expect(css(chip).paddingLeft).toBe('8px');
  expect(chip.textContent).toBe('Riunione di team');
  await userEvent.hover(chip);
  expect(css(chip).backgroundColor).toBe('rgb(10, 88, 202)');
});

test('all-day su un colore chiaro (giallo): testo scuro per il contrasto', async () => {
  const chip = await mount({ kind: 'all-day', color: 'yellow' });
  expect(css(chip).color).toBe('rgb(33, 37, 41)');
});

test('subtitle: nel dot accanto al titolo, nel block sotto l\'orario', async () => {
  const chip = await mount({ kind: 'dot', subtitle: 'Sala' });
  expect(chip.querySelector('.kp-event-chip__subtitle')!.textContent).toBe('Sala');
  act(() => root!.render(<EventChip kind="block" subtitle="Sala" title="Riunione" time="09:00" />));
  expect([...chip.querySelectorAll('.kp-event-chip__line')].map(l => l.textContent)).toEqual(['09:00', 'Sala']);
});

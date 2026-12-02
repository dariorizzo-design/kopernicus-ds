// Test con stili veri: misure e colori come nel componente Figma Widget.
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { TrendingUp } from 'lucide-react';
import { Widget, type WidgetProps } from './Widget';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(props: Partial<WidgetProps> = {}, width = 240) {
  host = document.createElement('div');
  host.style.width = `${width}px`;
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<Widget icon={TrendingUp} value="12" label="descrizione" title="Titolo" onAction={() => {}} {...props} />));
  return host.querySelector('.kp-widget')!;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
});
const css = (el: Element) => getComputedStyle(el);

test('sm: alto circa 68 px (padding 16 su tutti i lati), largo 240, raggio 8, valore 28 medium, icona 32 px', async () => {
  const w = await mount();
  const r = w.getBoundingClientRect();
  expect(r.width).toBeCloseTo(240, 0);
  expect(r.height).toBeCloseTo(67.6, 0);
  expect(css(w).paddingTop).toBe('16px');
  expect(css(w).paddingLeft).toBe('16px');
  expect(css(w).borderTopLeftRadius).toBe('8px');
  expect(css(w.querySelector('.kp-widget__value')!).fontSize).toBe('28px');
  expect(css(w.querySelector('.kp-widget__value')!).fontWeight).toBe('500');
  expect(w.querySelector('.kp-widget__icon')!.getBoundingClientRect().width).toBeCloseTo(32, 0);
  expect(w.querySelector('.kp-widget__title')).toBeNull();
});

test('md: alto 149 px, titolo 16 medium, valore 48 light', async () => {
  const w = await mount({ size: 'md' });
  expect(w.getBoundingClientRect().height).toBeCloseTo(149, 0);
  expect(css(w.querySelector('.kp-widget__title')!).fontSize).toBe('16px');
  expect(css(w.querySelector('.kp-widget__value')!).fontSize).toBe('48px');
  expect(css(w.querySelector('.kp-widget__value')!).fontWeight).toBe('300');
});

test('toni: neutral e warning', async () => {
  const w = await mount();
  expect(css(w.querySelector('.kp-widget__icon')!).backgroundColor).toBe('rgb(248, 249, 250)');
  act(() => root!.render(<Widget tone="warning" icon={TrendingUp} value="1" label="x" />));
  const icon = host!.querySelector('.kp-widget__icon')!;
  expect(css(icon).backgroundColor).toBe('rgb(255, 243, 205)');
  expect(css(icon).color).toBe('rgb(102, 77, 3)');
});

test('larghezza fluida: prende quella del contenitore, con un minimo di 220 px', async () => {
  let w = await mount({}, 400);
  expect(w.getBoundingClientRect().width).toBeCloseTo(400, 0);
  act(() => root?.unmount());
  host?.remove();
  w = await mount({}, 150);
  expect(w.getBoundingClientRect().width).toBeCloseTo(220, 0);
});

test('azione: compare solo con onAction ed è cliccabile', async () => {
  const fn = vi.fn();
  const w = await mount({ onAction: fn });
  await userEvent.click(w.querySelector('button')!);
  expect(fn).toHaveBeenCalledTimes(1);
  act(() => root!.render(<Widget icon={TrendingUp} value="1" label="x" />));
  expect(host!.querySelector('button')).toBeNull();
});

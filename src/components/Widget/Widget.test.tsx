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
  await act(async () => root!.render(<Widget icon={TrendingUp} value="12" label="descrizione" title="Titolo" onClick={() => {}} {...props} />));
  return host.querySelector('.kp-widget')!;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
});
const css = (el: Element) => getComputedStyle(el);

test('sm: alto circa 60 px (padding 12 su tutti i lati), largo 240, raggio 16, valore 28 medium, icona 32 px', async () => {
  const w = await mount();
  const r = w.getBoundingClientRect();
  expect(r.width).toBeCloseTo(240, 0);
  expect(r.height).toBeCloseTo(60, 0);
  expect(css(w).paddingTop).toBe('12px');
  expect(css(w).paddingLeft).toBe('12px');
  expect(css(w).borderTopLeftRadius).toBe('16px');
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

test('larghezza fissa di 240 px, qualunque sia il contenitore', async () => {
  let w = await mount({}, 400);
  expect(w.getBoundingClientRect().width).toBeCloseTo(240, 0);
  act(() => root?.unmount());
  host?.remove();
  w = await mount({}, 150);
  expect(w.getBoundingClientRect().width).toBeCloseTo(240, 0);
});

test('interattivo: tutto il widget è un bottone; la freccia è decorativa e senza onClick né href non c\'è', async () => {
  const fn = vi.fn();
  const w = await mount({ onClick: fn });
  expect(w.tagName).toBe('BUTTON');
  expect(w.querySelectorAll('button')).toHaveLength(0); // niente bottone annidato
  const arrow = w.querySelector('.kp-widget__action')!;
  expect(arrow.getAttribute('aria-hidden')).toBe('true');
  await userEvent.click(w.querySelector('.kp-widget__label')!); // click sul testo
  await userEvent.click(arrow); // click sulla freccia
  expect(fn).toHaveBeenCalledTimes(2);
  expect(css(w).cursor).toBe('pointer');
  act(() => root!.render(<Widget icon={TrendingUp} value="1" label="x" />));
  const plain = host!.querySelector('.kp-widget')!;
  expect(plain.tagName).toBe('DIV');
  expect(plain.querySelector('.kp-widget__action')).toBeNull();
});

test('con href tutto il widget è un link; hover con ombra e focus con anello', async () => {
  const w = await mount({ href: '/richieste', onClick: undefined });
  expect(w.tagName).toBe('A');
  expect(w.getAttribute('href')).toBe('/richieste');
  expect(css(w).textDecorationLine).toBe('none');
  await userEvent.hover(w);
  expect(css(w).boxShadow).not.toBe('none');
  await userEvent.keyboard('{Tab}');
  expect(css(w).outlineStyle).toBe('solid');
  expect(css(w).outlineWidth).toBe('2px');
});

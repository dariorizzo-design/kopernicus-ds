// Test con stili veri: misure e colori del Widget (un solo layout: icona, titolo e descrizione, cifra a destra).
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { TrendingUp } from 'lucide-react';
import { Widget, type WidgetProps } from './Widget';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(props: Partial<WidgetProps> = {}, width = 400) {
  host = document.createElement('div');
  host.style.width = `${width}px`;
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<Widget icon={TrendingUp} value="12" title="Titolo" description="descrizione" onClick={() => {}} {...props} />));
  return host.querySelector('.kp-widget')!;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
});
const css = (el: Element) => getComputedStyle(el);
const q = (w: Element, sel: string) => w.querySelector(sel)!;

test('misure: largo 320, alto circa 66, padding 12/16, raggio 16, icona 32 px', async () => {
  const w = await mount();
  const r = w.getBoundingClientRect();
  expect(r.width).toBeCloseTo(320, 0);
  expect(r.height).toBeCloseTo(66, 0);
  expect(css(w).paddingTop).toBe('12px');
  expect(css(w).paddingLeft).toBe('16px');
  expect(css(w).borderTopLeftRadius).toBe('16px');
  expect(q(w, '.kp-widget__icon').getBoundingClientRect().width).toBeCloseTo(32, 0);
});

test('testi: titolo 16 medium, descrizione 14, cifra 32 medium con unità 20, tutto nero (la cifra non prende il tono)', async () => {
  const w = await mount({ tone: 'pink', unit: 'h' });
  expect(css(q(w, '.kp-widget__title')).fontSize).toBe('16px');
  expect(css(q(w, '.kp-widget__title')).fontWeight).toBe('500');
  expect(css(q(w, '.kp-widget__description')).fontSize).toBe('14px');
  expect(css(q(w, '.kp-widget__value')).fontSize).toBe('32px');
  expect(css(q(w, '.kp-widget__value')).fontWeight).toBe('500');
  expect(css(q(w, '.kp-widget__unit')).fontSize).toBe('20px');
  expect(css(q(w, '.kp-widget__value')).color).toBe(css(q(w, '.kp-widget__unit')).color);
  expect(css(q(w, '.kp-widget__value')).color).toBe('rgb(33, 37, 41)');
});

test('ordine: icona, testi, cifra; la cifra sta a destra del widget', async () => {
  const w = await mount();
  const icon = q(w, '.kp-widget__icon').getBoundingClientRect();
  const text = q(w, '.kp-widget__text').getBoundingClientRect();
  const value = q(w, '.kp-widget__value').getBoundingClientRect();
  expect(icon.right).toBeLessThanOrEqual(text.left);
  expect(text.right).toBeLessThanOrEqual(value.left);
  expect(w.getBoundingClientRect().right - value.right).toBeCloseTo(17, 0); // bordo 1 + padding 16
});

test('numero negativo: segno meno, stessi colori', async () => {
  const w = await mount({ value: -4, unit: 'h' });
  expect(q(w, '.kp-widget__value').textContent).toBe('−4h');
  expect(css(q(w, '.kp-widget__value')).color).toBe('rgb(33, 37, 41)');
  expect(w.getBoundingClientRect().height).toBeCloseTo(66, 0);
});

test('toni: neutral e warning', async () => {
  const w = await mount();
  expect(css(q(w, '.kp-widget__icon')).backgroundColor).toBe('rgb(233, 236, 239)'); // secondary-bg: più scuro del fondo del widget
  act(() => root!.render(<Widget tone="warning" icon={TrendingUp} value="1" title="T" description="x" />));
  const icon = host!.querySelector('.kp-widget__icon')!;
  expect(css(icon).backgroundColor).toBe('rgb(255, 243, 205)');
  expect(css(icon).color).toBe('rgb(153, 116, 4)'); // yellow-700: l'icona è più chiara del testo (yellow-800)
});

test('larghezza minima di 320 px, qualunque sia il contenitore; si allunga con il contenuto invece di andare a capo', async () => {
  let w = await mount({}, 500);
  expect(w.getBoundingClientRect().width).toBeCloseTo(320, 0);
  act(() => root?.unmount());
  host?.remove();
  w = await mount({}, 200);
  expect(w.getBoundingClientRect().width).toBeCloseTo(320, 0);
  act(() => root?.unmount());
  host?.remove();
  // Titolo lungo e cifra larga: il widget cresce e resta alto come gli altri (niente righe in più)
  w = await mount({ title: 'Titolo molto più lungo del solito (2025)', value: '366,40', unit: '€' }, 800);
  expect(w.getBoundingClientRect().width).toBeGreaterThan(320);
  expect(w.getBoundingClientRect().height).toBeCloseTo(66, 0);
});

test('interattivo: tutto il widget è un bottone, senza bottoni annidati; senza onClick né href è statico', async () => {
  const fn = vi.fn();
  const w = await mount({ onClick: fn });
  expect(w.tagName).toBe('BUTTON');
  expect(w.querySelectorAll('button')).toHaveLength(0);
  await userEvent.click(q(w, '.kp-widget__description'));
  await userEvent.click(q(w, '.kp-widget__value'));
  expect(fn).toHaveBeenCalledTimes(2);
  expect(css(w).cursor).toBe('pointer');
  act(() => root!.render(<Widget icon={TrendingUp} value="1" title="T" description="x" />));
  expect(host!.querySelector('.kp-widget')!.tagName).toBe('DIV');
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

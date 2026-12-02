// Test con stili veri: misure e colori come nel componente Figma Selection Bar, conteggio, azioni ed Esc.
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { SelectionBar, type SelectionBarProps } from './SelectionBar';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(props: Partial<SelectionBarProps> = {}) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<SelectionBar count={3} {...props} />));
  return host;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
});
const css = (el: Element) => getComputedStyle(el);

test('misure e stile come in Figma: alta 49 px, raggio 16 (concentrico ai bottoni), bordo, ombra e padding 8/16', async () => {
  const el = await mount();
  const bar = el.querySelector('.kp-selection-bar')!;
  expect(bar.getBoundingClientRect().height).toBeCloseTo(49, 0);
  expect(css(bar).borderTopLeftRadius).toBe('16px');
  // Concentrico: raggio della barra = raggio dei bottoni (8) + padding a destra (8)
  const button = bar.querySelector('button:last-of-type')!;
  expect(parseFloat(css(bar).borderTopLeftRadius)).toBe(parseFloat(css(button).borderTopLeftRadius) + parseFloat(css(bar).paddingRight));
  expect(css(bar).backgroundColor).toBe('rgb(255, 255, 255)');
  expect(css(bar).borderTopColor).toBe('rgb(222, 226, 230)');
  expect(css(bar).boxShadow).not.toBe('none');
  expect(css(bar).paddingLeft).toBe('16px');
  expect(css(bar).paddingRight).toBe('8px');
  expect(css(bar).columnGap).toBe('16px');
});

test('conteggio al singolare e al plurale; con 0 non compare', async () => {
  const el = await mount({ count: 3 });
  expect(el.textContent).toContain('3 elementi selezionati');
  act(() => root!.render(<SelectionBar count={1} />));
  expect(el.textContent).toContain('1 elemento selezionato');
  act(() => root!.render(<SelectionBar count={0} />));
  expect(el.querySelector('.kp-selection-bar')).toBeNull();
});

test('azione primary e bottone annulla secondary: click e testi personalizzati', async () => {
  const onAction = vi.fn();
  const onCancel = vi.fn();
  const el = await mount({ onAction, onCancel, actionLabel: 'Giustifica' });
  const [cancel, action] = [...el.querySelectorAll('button')];
  expect(cancel.textContent).toBe('Annulla selezione');
  expect(action.textContent).toBe('Giustifica');
  expect(css(action).backgroundColor).toBe('rgb(13, 110, 253)');
  expect(css(cancel).color).toBe('rgb(73, 80, 87)'); // annulla: text secondary, non rosso
  expect(css(cancel).backgroundColor).toBe('rgba(0, 0, 0, 0)'); // senza sfondo
  await userEvent.click(action);
  expect(onAction).toHaveBeenCalledTimes(1);
  await userEvent.click(cancel);
  expect(onCancel).toHaveBeenCalledTimes(1);
});

test('Esc annulla la selezione', async () => {
  const onCancel = vi.fn();
  await mount({ onCancel });
  await userEvent.keyboard('{Escape}');
  expect(onCancel).toHaveBeenCalledTimes(1);
});

test('invertita: fondo scuro e testo chiaro, annulla in text chiaro, azione primary blu', async () => {
  const el = await mount({ appearance: 'inverted' });
  const bar = el.querySelector('.kp-selection-bar')!;
  expect(css(bar).backgroundColor).toBe('rgb(33, 37, 41)');
  expect(css(bar).color).toBe('rgb(255, 255, 255)');
  const [cancel, action] = [...el.querySelectorAll('button')];
  expect(css(cancel).backgroundColor).toMatch(/(, 0\)|\/ 0\))$/); // senza sfondo (trasparente)
  expect(css(cancel).color).not.toBe('rgb(73, 80, 87)'); // non il grigio scuro della barra chiara
  expect(css(action).backgroundColor).toBe('rgb(13, 110, 253)');
  expect(css(bar).borderTopLeftRadius).toBe('16px'); // resta concentrica
});

test('comparsa animata: sale e si schiarisce in 180 ms (spenta con "riduci movimento")', async () => {
  const el = await mount();
  const bar = el.querySelector('.kp-selection-bar')!;
  expect(css(bar).animationName).toBe('kp-selection-bar-in');
  expect(css(bar).animationDuration).toBe('0.18s');
});

// Test con stili veri: misure e colori come nel componente Figma FAB.
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Fab, type FabProps } from './Fab';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(props: Partial<FabProps> = {}) {
  host = document.createElement('div');
  host.style.padding = '24px';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<Fab label="Giustifica" {...props} />));
  return host.querySelector('button')!;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
});
const css = (el: Element) => getComputedStyle(el);

test('icon: tondo 56 px, fondo primary, icona bianca 24 px, ombra, nome accessibile', async () => {
  const b = await mount();
  const r = b.getBoundingClientRect();
  expect([Math.round(r.width), Math.round(r.height)]).toEqual([56, 56]);
  expect(css(b).backgroundColor).toBe('rgb(13, 110, 253)');
  expect(css(b).borderTopLeftRadius).not.toBe('0px');
  expect(css(b).boxShadow).not.toBe('none');
  expect(b.querySelector('svg')!.getBoundingClientRect().width).toBeCloseTo(24, 0);
  expect(b.getAttribute('aria-label')).toBe('Giustifica');
});

test('extended: alto 48 px, padding 12/20/12/16, testo 16 medium bianco', async () => {
  const b = await mount({ kind: 'extended' });
  expect(b.getBoundingClientRect().height).toBeCloseTo(48, 0);
  expect(css(b).paddingRight).toBe('20px');
  expect(css(b).paddingLeft).toBe('16px');
  expect(css(b).color).toBe('rgb(255, 255, 255)');
  expect(css(b).fontWeight).toBe('500');
  expect(b.textContent).toBe('Giustifica');
});

test('badge: in alto a destra, sporge di 4 px sopra e 2 a destra', async () => {
  const b = await mount({ notification: 2 });
  const badge = b.querySelector('.kp-btn__badge')!.getBoundingClientRect();
  const r = b.getBoundingClientRect();
  expect(Math.round(r.top - badge.top)).toBe(4);
  expect(Math.round(badge.right - r.right)).toBe(2);
  expect(b.getAttribute('aria-label')).toContain('2');
});

test('click e hover più scuro', async () => {
  const fn = vi.fn();
  const b = await mount({ onClick: fn });
  await userEvent.hover(b);
  expect(css(b).backgroundColor).toBe('rgb(10, 88, 202)');
  await userEvent.click(b);
  expect(fn).toHaveBeenCalledTimes(1);
});

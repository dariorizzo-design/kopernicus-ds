// Test con tastiera reale e stili veri: misure, colori, hover e focus come in Figma.
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Breadcrumbs } from './Breadcrumbs';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(node: React.ReactNode) {
  host = document.createElement('div');
  host.style.padding = '24px';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(node));
  return host;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
});

const ITEMS = [{ label: 'Home', href: '#' }, { label: 'Libreria', href: '#' }, { label: 'Pagina corrente' }];

test('come in Figma: alto 21, testo 14, voci secondary-color, pagina corrente body-color, separatore "/" a 8 px', async () => {
  const el = await mount(<Breadcrumbs items={ITEMS} />);
  const ol = el.querySelector<HTMLElement>('.breadcrumb')!;
  expect(ol.getBoundingClientRect().height).toBe(21);
  expect(getComputedStyle(ol).marginBottom).toBe('0px');
  const [home, , current] = [...el.querySelectorAll<HTMLElement>('.breadcrumb-item')];
  const link = home.querySelector('a')!;
  expect(getComputedStyle(link).fontSize).toBe('14px');
  expect(getComputedStyle(link).color).toBe('rgba(33, 37, 41, 0.75)');
  expect(getComputedStyle(link).textDecorationLine).toBe('none');
  expect(getComputedStyle(current).color).toBe('rgb(33, 37, 41)');
  const sep = getComputedStyle(current, '::before');
  expect(sep.content).toBe('"/"');
  expect(sep.color).toBe('rgba(33, 37, 41, 0.7)');
  expect([sep.paddingRight, getComputedStyle(current).paddingLeft]).toEqual(['8px', '8px']);
});

test('hover: testo body-color sottolineato', async () => {
  const el = await mount(<Breadcrumbs items={ITEMS} />);
  const link = el.querySelector('a')!;
  await userEvent.hover(link);
  expect(getComputedStyle(link).color).toBe('rgb(33, 37, 41)');
  expect(getComputedStyle(link).textDecorationLine).toBe('underline');
  await userEvent.unhover(link);
});

test('con Tab compare l\'anello pieno da 2px staccato di 2px', async () => {
  const el = await mount(<Breadcrumbs items={ITEMS} />);
  await userEvent.keyboard('{Tab}');
  const link = el.querySelector('a')!;
  expect(document.activeElement).toBe(link);
  const s = getComputedStyle(link);
  expect([s.outlineStyle, s.outlineWidth, s.outlineOffset, s.outlineColor]).toEqual(['solid', '2px', '2px', 'rgb(13, 110, 253)']);
});

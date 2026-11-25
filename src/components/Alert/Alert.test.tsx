// Test con stili veri: misure e colori come in Figma, in Light e Dark.
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Info } from 'lucide-react';
import { Alert } from './Alert';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(node: React.ReactNode) {
  host = document.createElement('div');
  host.style.width = '576px';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(node));
  return host;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  document.documentElement.removeAttribute('data-bs-theme');
});

const full = (color: 'info' | 'success' | 'danger' | 'warning' = 'info') => (
  <Alert color={color} icon={Info} link={{ label: 'an example link', href: '#' }} dismissible>
    A simple alert with
  </Alert>
);

test('misure come in Figma: alto 58, padding 16, raggio 8, bordo 1, testo 16/24, 8 px tra icona, testo e X', async () => {
  const el = await mount(full());
  const alert = el.querySelector<HTMLElement>('.kp-alert')!;
  expect(alert.getBoundingClientRect().height).toBe(58);
  const s = getComputedStyle(alert);
  expect([s.padding, s.borderTopLeftRadius, s.borderTopWidth, s.fontSize, s.lineHeight, s.marginBottom]).toEqual(['16px', '8px', '1px', '16px', '24px', '0px']);
  const icon = alert.querySelector('.kp-alert__icon svg')!.getBoundingClientRect();
  const content = alert.querySelector('.kp-alert__content')!.getBoundingClientRect();
  const close = alert.querySelector('.kp-alert__close')!.getBoundingClientRect();
  expect(icon.width).toBe(16);
  expect(content.left - icon.right).toBe(8);
  expect(close.left - content.right).toBe(8);
  expect([close.width, close.height]).toEqual([24, 24]);
  expect(icon.top + icon.height / 2).toBe(close.top + close.height / 2); // icona centrata sulla prima riga
});

test('colori in Light: info grigio, link in grassetto e sottolineato, X a colore pieno', async () => {
  const el = await mount(full('info'));
  const alert = el.querySelector<HTMLElement>('.kp-alert')!;
  const s = getComputedStyle(alert);
  expect([s.backgroundColor, s.borderTopColor, s.color]).toEqual(['rgb(248, 249, 250)', 'rgb(233, 236, 239)', 'rgb(73, 80, 87)']);
  const link = getComputedStyle(alert.querySelector('a')!);
  expect([link.color, link.fontWeight, link.textDecorationLine]).toEqual(['rgb(73, 80, 87)', '700', 'underline']);
  const close = getComputedStyle(alert.querySelector('.kp-alert__close')!);
  expect([close.color, close.opacity]).toEqual(['rgb(73, 80, 87)', '1']);
});

test('colori in Dark: danger red/900, red/700, red/300', async () => {
  document.documentElement.setAttribute('data-bs-theme', 'dark');
  const el = await mount(full('danger'));
  const s = getComputedStyle(el.querySelector('.kp-alert')!);
  expect([s.backgroundColor, s.borderTopColor, s.color]).toEqual(['rgb(44, 11, 14)', 'rgb(132, 32, 41)', 'rgb(234, 134, 143)']);
});

test('X: con Tab anello pieno da 2px staccato di 2px', async () => {
  const el = await mount(<Alert dismissible>Value 1</Alert>);
  await userEvent.keyboard('{Tab}');
  const close = el.querySelector<HTMLElement>('.kp-alert__close')!;
  expect(document.activeElement).toBe(close);
  const s = getComputedStyle(close);
  expect([s.outlineStyle, s.outlineWidth, s.outlineOffset]).toEqual(['solid', '2px', '2px']);
});

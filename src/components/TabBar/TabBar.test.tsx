// Test con stili veri: misure e colori come nei componenti Figma Tab Bar e Tab Bar Item.
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Bell, House, Search } from 'lucide-react';
import { TabBar } from './TabBar';
import { TabBarItem } from '../TabBarItem/TabBarItem';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(onClick = () => {}) {
  host = document.createElement('div');
  host.style.width = '375px';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () =>
    root!.render(
      <TabBar>
        <TabBarItem label="Home" icon={House} active />
        <TabBarItem label="Cerca" icon={Search} onClick={onClick} />
        <TabBarItem label="Notifiche" icon={Bell} />
      </TabBar>,
    ),
  );
  return host;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
});
const css = (el: Element) => getComputedStyle(el);

test('barra alta 56 px, linea sopra, voci larghe uguali (125 px con 3 voci)', async () => {
  const h = await mount();
  const nav = h.querySelector('nav')!;
  expect(nav.getBoundingClientRect().height).toBeCloseTo(56, 0);
  expect(css(nav).borderTopWidth).toBe('1px');
  expect(css(nav).borderTopColor).toBe('rgb(222, 226, 230)');
  const items = [...h.querySelectorAll('.kp-tab-bar-item')];
  expect(items.map(i => Math.round(i.getBoundingClientRect().width))).toEqual([125, 125, 125]);
  expect(items[0].getBoundingClientRect().height).toBeCloseTo(39, 0);
});

test('voce: icona 16 px sopra al testo, 2 px tra i due; attiva in primary-text, le altre secondarie', async () => {
  const h = await mount();
  const [a, b] = [...h.querySelectorAll('.kp-tab-bar-item')];
  const icon = a.querySelector('svg')!.getBoundingClientRect();
  const label = a.querySelector('.kp-tab-bar-item__label')!.getBoundingClientRect();
  expect(icon.width).toBeCloseTo(16, 0);
  expect(label.top - icon.bottom).toBeCloseTo(2, 0);
  expect(css(a).color).toBe('rgb(10, 88, 202)');
  expect(a.getAttribute('aria-current')).toBe('page');
  expect(css(b).color).toBe('rgba(33, 37, 41, 0.75)');
  expect(b.getAttribute('aria-current')).toBeNull();
});

test('click sulla voce', async () => {
  const fn = vi.fn();
  const h = await mount(fn);
  await userEvent.click(h.querySelectorAll('.kp-tab-bar-item')[1]);
  expect(fn).toHaveBeenCalledTimes(1);
});

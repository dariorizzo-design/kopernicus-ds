// Test con stili veri: misure e colori come nei componenti Figma Side Menu, Menu Item e Menu Section.
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Gauge, ShoppingCart } from 'lucide-react';
import { SideMenu, type SideMenuProps } from './SideMenu';
import { MenuItem } from '../MenuItem/MenuItem';
import { MenuSection } from '../MenuSection/MenuSection';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(props: Partial<SideMenuProps> = {}, onNav = () => {}) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () =>
    root!.render(
      <SideMenu {...props}>
        <MenuSection label="Sezione" />
        <MenuItem icon={Gauge} label="Dashboard" active />
        <MenuItem icon={ShoppingCart} label="Ordini" badge={4} onClick={onNav}>
          <MenuItem level={2} label="In corso" />
        </MenuItem>
        <MenuItem icon={Gauge} label="Esci" disabled />
      </SideMenu>,
    ),
  );
  return host;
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

test('esteso: largo 260 px, voce alta 40 px, raggio 6, titolo sezione secondario', async () => {
  const h = await mount();
  expect(h.querySelector('nav')!.getBoundingClientRect().width).toBeCloseTo(260, 0);
  const item = [...h.querySelectorAll('.kp-menu-item')].find(i => i.textContent === 'Dashboard')!;
  expect(item.getBoundingClientRect().height).toBeCloseTo(40, 0);
  expect(css(item).borderTopLeftRadius).toBe('6px');
  expect(css(h.querySelector('.kp-menu-section__title')!).color).toBe('rgba(33, 37, 41, 0.75)');
});

test('stati: active primary con testo bianco, disabled grigio, hover tertiary-bg', async () => {
  const h = await mount();
  await away();
  const items = [...h.querySelectorAll('.kp-menu-item')];
  const active = items.find(i => i.textContent === 'Dashboard')!;
  const disabled = items.find(i => i.textContent === 'Esci')!;
  expect(css(active).backgroundColor).toBe('rgb(13, 110, 253)');
  expect(css(active).color).toBe('rgb(255, 255, 255)');
  expect(active.getAttribute('aria-current')).toBe('page');
  expect(css(disabled).backgroundColor).toBe('rgb(233, 236, 239)');
  expect((disabled as HTMLButtonElement).disabled).toBe(true);
  const ordini = items.find(i => i.textContent?.startsWith('Ordini'))!;
  await userEvent.hover(ordini);
  expect(css(ordini).backgroundColor).toBe('color(srgb 0.423529 0.458824 0.490196 / 0.15)'); // hover grigio comune: gray-600 al 15%
});

test('sottovoci: il click apre e chiude, con aria-expanded e livello 2 rientrato di 48 px', async () => {
  const onNav = vi.fn();
  const h = await mount({}, onNav);
  const ordini = [...h.querySelectorAll('.kp-menu-item')].find(i => i.textContent?.startsWith('Ordini'))!;
  expect(ordini.getAttribute('aria-expanded')).toBe('false');
  expect(h.textContent).not.toContain('In corso');
  await userEvent.click(ordini);
  expect(ordini.getAttribute('aria-expanded')).toBe('true');
  const sub = [...h.querySelectorAll('.kp-menu-item')].find(i => i.textContent === 'In corso')!;
  expect(css(sub).paddingLeft).toBe('48px');
  expect(onNav).toHaveBeenCalledTimes(1);
});

test('compresso: largo 64 px, voci 40x40 con nome accessibile, badge in alto a destra, sezione come linea', async () => {
  const h = await mount({ defaultCollapsed: true });
  expect(h.querySelector('nav')!.getBoundingClientRect().width).toBeCloseTo(64, 0);
  const items = [...h.querySelectorAll('.kp-menu-item')];
  expect(items[0].getBoundingClientRect().width).toBeCloseTo(40, 0);
  expect(items[0].getAttribute('aria-label')).toBe('Dashboard');
  expect(items[1].getAttribute('aria-label')).toContain('4');
  expect(items[1].getAttribute('aria-expanded')).toBeNull();
  const badge = items[1].querySelector('.kp-menu-item__badge')!.getBoundingClientRect();
  expect(Math.round(badge.top - items[1].getBoundingClientRect().top)).toBe(2);
  expect(h.querySelector('.kp-menu-section-collapsed')).not.toBeNull();
});

test('il bottone in alto comprime e espande il menu', async () => {
  const fn = vi.fn();
  const h = await mount({ onCollapsedChange: fn });
  const toggle = h.querySelector('.kp-side-menu__header button')!;
  expect(toggle.getAttribute('aria-expanded')).toBe('true');
  await userEvent.click(toggle);
  expect(fn).toHaveBeenCalledWith(true);
  expect(h.querySelector('nav')!.classList.contains('kp-side-menu-collapsed')).toBe(true);
  await userEvent.click(h.querySelector('.kp-side-menu__header button')!);
  expect(h.querySelector('nav')!.classList.contains('kp-side-menu-collapsed')).toBe(false);
});

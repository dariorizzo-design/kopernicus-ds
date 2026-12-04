// Test con stili veri e tastiera reale: misure e colori come nei componenti Figma Tabs e Tab (Style = pills), in Light e Dark.
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { User } from 'lucide-react';
import { Tabs, type TabsProps } from './Tabs';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
const ITEMS: TabsProps['items'] = [
  { value: 'a', label: 'Active', content: 'A' },
  { value: 'b', label: 'Link', content: 'B' },
  { value: 'c', label: 'Link', content: 'C' },
  { value: 'd', label: 'Disabled', disabled: true },
];
async function mount(props: Partial<TabsProps> = {}, width = 560) {
  host = document.createElement('div');
  host.style.width = `${width}px`;
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<Tabs label="Schede" items={ITEMS} {...props} />));
  return host;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  document.documentElement.removeAttribute('data-bs-theme');
});

const css = (el: Element) => getComputedStyle(el);
const tabs = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('[role="tab"]')];

test('barra: alta 48, padding 4, 4 px tra le schede, sfondo body-tertiary-bg, a pillola; larga quanto le schede (start)', async () => {
  const el = await mount();
  const list = el.querySelector('[role="tablist"]')!;
  const s = css(list);
  expect(list.getBoundingClientRect().height).toBe(48);
  expect([s.padding, s.columnGap, s.backgroundColor, s.borderTopLeftRadius]).toEqual(['4px', '4px', 'rgb(248, 249, 250)', '800px']);
  const [a, b] = tabs(el).map(t => t.getBoundingClientRect());
  expect(b.left - a.right).toBe(4);
  expect(list.getBoundingClientRect().width).toBeLessThan(560);
});

test('scheda: alta 40, padding 8/16, testo 16/24 body-color; attiva sfondo primary e testo bianco; disabilitata grigia', async () => {
  const el = await mount();
  const [active, link, , disabled] = tabs(el);
  expect(link.getBoundingClientRect().height).toBe(40);
  expect([css(link).padding, css(link).fontSize, css(link).lineHeight, css(link).color, css(link).backgroundColor]).toEqual([
    '8px 16px', '16px', '24px', 'rgb(33, 37, 41)', 'rgba(0, 0, 0, 0)',
  ]);
  // Lo sfondo primary è la pillola, sotto la scheda attiva: stessa posizione e misure della scheda
  await new Promise(r => setTimeout(r, 400)); // il font si carica e le schede cambiano di poco: la pillola le segue (animando)
  const pill = el.querySelector('.kp-tabs__pill')!;
  expect([css(pill).backgroundColor, css(active).color]).toEqual(['rgb(13, 110, 253)', 'rgb(255, 255, 255)']);
  const [p, t] = [pill.getBoundingClientRect(), active.getBoundingClientRect()];
  expect([p.left, p.top, p.width, p.height]).toEqual([t.left, t.top, t.width, t.height]);
  expect(css(disabled).color).toBe('rgba(33, 37, 41, 0.75)');
});

test('hover: sfondo body-secondary-bg', async () => {
  const el = await mount();
  await userEvent.hover(tabs(el)[1]);
  expect(css(tabs(el)[1]).backgroundColor).toBe('color(srgb 0.423529 0.458824 0.490196 / 0.15)'); // hover grigio comune: gray-600 al 15%
});

test('icona 16 px a 8 px dal testo', async () => {
  const el = await mount({ items: [{ value: 'a', label: 'Anagrafica', icon: User }] });
  const icon = el.querySelector('[role="tab"] svg')!.getBoundingClientRect();
  const text = el.querySelector('[role="tab"] span')!.getBoundingClientRect();
  expect([icon.width, text.left - icon.right]).toEqual([16, 8]);
});

test('fill: barra larga quanto il contenitore e schede della stessa larghezza', async () => {
  const el = await mount({ layout: 'fill' });
  expect(el.querySelector('[role="tablist"]')!.getBoundingClientRect().width).toBe(560);
  const widths = tabs(el).map(t => Math.round(t.getBoundingClientRect().width));
  expect(new Set(widths).size).toBe(1);
});

test('focus da tastiera: anello 2 px focus-ring-color staccato di 2 px; le frecce aprono la scheda accanto', async () => {
  const el = await mount();
  await userEvent.tab();
  const [a, b] = tabs(el);
  expect(document.activeElement).toBe(a);
  expect([css(a).outlineStyle, css(a).outlineWidth, css(a).outlineColor, css(a).outlineOffset]).toEqual(['solid', '2px', 'rgb(13, 110, 253)', '2px']);
  await userEvent.keyboard('{ArrowRight}');
  expect(document.activeElement).toBe(b);
  expect(b.getAttribute('aria-selected')).toBe('true');
  expect(el.querySelector('[role="tabpanel"]:not([hidden])')!.textContent).toBe('B');
});

test('molte schede in poco spazio: la barra scorre in orizzontale e non esce dal contenitore', async () => {
  const many = Array.from({ length: 8 }, (_, i) => ({ value: String(i), label: `Scheda ${i + 1}` }));
  const el = await mount({ items: many }, 343);
  const list = el.querySelector<HTMLElement>('[role="tablist"]')!;
  expect(list.getBoundingClientRect().width).toBe(343);
  expect(list.scrollWidth).toBeGreaterThan(343);
  expect(css(list).overflowX).toBe('auto');
});

test('colori in Dark: barra body-tertiary-bg scura, testo gray/300', async () => {
  document.documentElement.setAttribute('data-bs-theme', 'dark');
  const el = await mount();
  expect([css(el.querySelector('[role="tablist"]')!).backgroundColor, css(tabs(el)[1]).color]).toEqual(['rgb(43, 48, 53)', 'rgb(222, 226, 230)']);
});

test('la pillola scorre sulla scheda scelta: parte già al suo posto, poi si anima in circa 200 ms', async () => {
  const el = await mount();
  const pill = el.querySelector<HTMLElement>('.kp-tabs__pill')!;
  await new Promise(r => setTimeout(r, 50)); // l'animazione si accende dopo la prima misura
  expect(css(pill).transitionProperty).toContain('transform');
  expect(css(pill).transitionDuration.split(',')[0]).toBe('0.2s');
  const [, b] = tabs(el);
  await userEvent.click(b);
  await new Promise(r => setTimeout(r, 20));
  const mid = pill.getBoundingClientRect().left; // a metà strada: tra la prima scheda e la seconda
  await new Promise(r => setTimeout(r, 400));
  const end = pill.getBoundingClientRect();
  expect(end.left).toBe(b.getBoundingClientRect().left);
  expect(end.width).toBe(b.getBoundingClientRect().width);
  expect(mid).toBeLessThan(end.left);
  expect(css(b).color).toBe('rgb(255, 255, 255)');
});

test('la pillola segue anche i cambi di larghezza della barra (fill)', async () => {
  const el = await mount({ layout: 'fill' }, 560);
  await new Promise(r => setTimeout(r, 50));
  host!.style.width = '400px';
  await new Promise(r => setTimeout(r, 400));
  const active = tabs(el)[0].getBoundingClientRect();
  const pill = el.querySelector('.kp-tabs__pill')!.getBoundingClientRect();
  expect([pill.left, pill.width]).toEqual([active.left, active.width]);
});

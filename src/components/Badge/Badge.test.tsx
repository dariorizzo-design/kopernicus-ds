// Test con stili veri: misure e colori come in Figma, in Light e Dark.
import { afterEach, expect, test } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Info } from 'lucide-react';
import { Badge } from './Badge';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(node: React.ReactNode) {
  host = document.createElement('div');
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

test('misure come in Figma: sm alto 23 (testo 14, padding 0 8), md alto 26 (testo 16, padding 0 12), raggio 6, bordo 1', async () => {
  const el = await mount(
    <>
      <Badge size="sm">Badge</Badge>
      <Badge size="md">Badge</Badge>
    </>,
  );
  const [sm, md] = [...el.querySelectorAll<HTMLElement>('.kp-badge')];
  expect(sm.getBoundingClientRect().height).toBe(23);
  expect(md.getBoundingClientRect().height).toBe(26);
  const s = getComputedStyle(sm);
  const m = getComputedStyle(md);
  expect([s.fontSize, s.padding, s.fontWeight]).toEqual(['14px', '0px 8px', '400']);
  expect([m.fontSize, m.padding]).toEqual(['16px', '0px 12px']);
  expect(s.borderRadius).toBe('6px');
  expect(s.borderTopWidth).toBe('1px');
});

test('icona a sinistra: 14 / 16 px, a 4 px dal testo, colore del testo', async () => {
  const el = await mount(
    <>
      <Badge icon={Info} size="sm" color="success">Badge</Badge>
      <Badge icon={Info} size="md">Badge</Badge>
    </>,
  );
  const [sm, md] = [...el.querySelectorAll<HTMLElement>('.kp-badge')];
  const icon = sm.querySelector('svg') as SVGElement;
  expect(sm.firstElementChild).toBe(icon);
  expect(icon.getBoundingClientRect().width).toBe(14);
  expect(md.querySelector('svg')!.getBoundingClientRect().width).toBe(16);
  expect(getComputedStyle(sm).columnGap).toBe('4px');
  expect(getComputedStyle(icon).color).toBe(getComputedStyle(sm).color);
  expect(sm.getBoundingClientRect().height).toBe(23); // l'icona non cambia l'altezza
});

test('colori in Light: sfondo *-bg-subtle, bordo *-border-subtle, testo *-text-emphasis', async () => {
  const el = await mount(
    <>
      <Badge color="primary">Badge</Badge>
      <Badge color="warning">Badge</Badge>
    </>,
  );
  const [primary, warning] = [...el.querySelectorAll<HTMLElement>('.kp-badge')].map(n => getComputedStyle(n));
  expect([primary.backgroundColor, primary.borderTopColor, primary.color]).toEqual(['rgb(207, 226, 255)', 'rgb(158, 197, 254)', 'rgb(5, 44, 101)']);
  expect([warning.backgroundColor, warning.borderTopColor, warning.color]).toEqual(['rgb(255, 243, 205)', 'rgb(255, 218, 106)', 'rgb(102, 77, 3)']);
});

test('colori in Dark: blue/900, blue/700, blue/300', async () => {
  document.documentElement.setAttribute('data-bs-theme', 'dark');
  const el = await mount(<Badge color="primary">Badge</Badge>);
  const s = getComputedStyle(el.querySelector('.kp-badge')!);
  expect([s.backgroundColor, s.borderTopColor, s.color]).toEqual(['rgb(3, 22, 51)', 'rgb(8, 66, 152)', 'rgb(110, 168, 254)']);
});

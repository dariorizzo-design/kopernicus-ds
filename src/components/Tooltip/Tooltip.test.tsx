// Test con stili veri: misure e colori come in Figma, distanza dall'elemento, a capo oltre 200 px, cambio di lato.
import { afterEach, expect, test } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Tooltip, type TooltipPlacement } from './Tooltip';
import { Button } from '../Button/Button';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(node: React.ReactNode, style: Partial<CSSStyleDeclaration> = {}) {
  host = document.createElement('div');
  Object.assign(host.style, { padding: '80px 160px', ...style });
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(node));
  // Floating UI calcola la posizione dopo il primo frame
  await act(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(undefined)))));
  return host;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  document.documentElement.removeAttribute('data-bs-theme');
});

const open = (text: string, placement: TooltipPlacement = 'top') => (
  <Tooltip text={text} placement={placement} open>
    <Button>Button</Button>
  </Tooltip>
);
const parts = () => {
  const tooltip = document.querySelector('.kp-tooltip') as HTMLElement;
  return {
    tooltip,
    body: tooltip.querySelector('.kp-tooltip__body') as HTMLElement,
    arrow: tooltip.querySelector('.kp-tooltip__arrow') as HTMLElement,
    button: host!.querySelector('button') as HTMLElement,
  };
};

test('misure e colori come in Figma: alto 29, padding 4/8, raggio 6, emphasis-color con testo body-bg', async () => {
  await mount(open('Tooltip'));
  const { body, arrow } = parts();
  const style = getComputedStyle(body);
  expect(body.getBoundingClientRect().height).toBe(29);
  expect(style.padding).toBe('4px 8px');
  expect(style.borderRadius).toBe('6px');
  expect(style.fontSize).toBe('14px');
  expect(style.backgroundColor).toBe('rgb(0, 0, 0)'); // emphasis-color (Light) = black
  expect(style.color).toBe('rgb(255, 255, 255)'); // body-bg (Light) = white
  const a = arrow.getBoundingClientRect();
  expect([a.width, a.height]).toEqual([8, 4]);
});

test('in Dark i colori si invertono: corpo bianco, testo gray/900', async () => {
  document.documentElement.setAttribute('data-bs-theme', 'dark');
  await mount(open('Tooltip'));
  const style = getComputedStyle(parts().body);
  expect(style.backgroundColor).toBe('rgb(255, 255, 255)');
  expect(style.color).toBe('rgb(33, 37, 41)');
});

test('su ogni lato la punta della freccia sta a 4 px dal bottone, al centro', async () => {
  for (const placement of ['top', 'right', 'bottom', 'left'] as const) {
    await mount(open('Tooltip', placement));
    const { tooltip, arrow, button } = parts();
    expect(tooltip.classList).toContain(`kp-tooltip-${placement}`);
    const a = arrow.getBoundingClientRect();
    const b = button.getBoundingClientRect();
    const gap = { top: b.top - a.bottom, bottom: a.top - b.bottom, left: b.left - a.right, right: a.left - b.right }[placement];
    expect(gap).toBeCloseTo(4, 0);
    // al centro, a meno del mezzo pixel di arrotondamento (tooltip alto 29, bottone 38)
    const offCenter = placement === 'top' || placement === 'bottom' ? a.left + a.width / 2 - (b.left + b.width / 2) : a.top + a.height / 2 - (b.top + b.height / 2);
    expect(Math.abs(offCenter)).toBeLessThanOrEqual(0.5);
    act(() => root?.unmount());
    host?.remove();
  }
});

test('largo quanto il testo; oltre 200 px va a capo', async () => {
  await mount(<>{open('Breve')}</>);
  expect(parts().tooltip.getBoundingClientRect().width).toBeLessThan(80);
  act(() => root?.unmount());
  host?.remove();
  await mount(open('Le modifiche vengono salvate e inviate al responsabile per l\'approvazione'));
  const { tooltip, body } = parts();
  expect(tooltip.getBoundingClientRect().width).toBe(200);
  expect(body.getBoundingClientRect().height).toBeGreaterThan(29);
});

test('senza spazio sopra passa sotto', async () => {
  await mount(open('Tooltip', 'top'), { position: 'fixed', top: '0', left: '0', padding: '0 160px' });
  expect(parts().tooltip.classList).toContain('kp-tooltip-bottom');
});

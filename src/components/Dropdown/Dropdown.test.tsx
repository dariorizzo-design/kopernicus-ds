// Test con gli stili veri: misure e colori come in Figma (Dropdown Menu / Dropdown Item).
import { afterEach, expect, test } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { composeStories } from '@storybook/react-vite';
import * as stories from './Dropdown.stories';
import { DropdownItem, DropdownMenu } from './Dropdown';
import '../../styles';

const { Playground, StatiDellaVoce } = composeStories(stories);

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(node: React.ReactNode) {
  host = document.createElement('div');
  // Qui si misurano solo stili e misure: niente hover dal puntatore lasciato dai test precedenti
  host.style.pointerEvents = 'none';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(node));
  return host;
}
afterEach(() => { act(() => root?.unmount()); host?.remove(); });

test('voce alta 36 px; menu con padding 8, raggio 16, 4 px tra le voci', async () => {
  const el = await mount(<Playground />);
  const menu = el.querySelector('.kp-dropdown-menu') as HTMLElement;
  const items = [...menu.querySelectorAll('.kp-dropdown-item')];
  expect(items[0].getBoundingClientRect().height).toBe(36);
  const style = getComputedStyle(menu);
  expect(style.paddingTop).toBe('8px');
  expect(style.borderTopLeftRadius).toBe('16px');
  expect(items[1].getBoundingClientRect().top - items[0].getBoundingClientRect().bottom).toBe(4);
  // 4 voci: 4 × 36 + 3 × 4 + 2 × 8 + 2 = 174, come il Dropdown Menu di Figma
  expect(menu.getBoundingClientRect().height).toBe(174);
});

test('larghezza: almeno 200 px (dropdown/min-width), sopra si adatta alla voce più lunga', async () => {
  const el = await mount(
    <>
      <Playground />
      <div style={{ width: 600 }}>
        <DropdownMenu aria-label="Lista con voce lunga">
          <DropdownItem text="Una voce molto più lunga delle altre, che allarga il menu" />
        </DropdownMenu>
      </div>
    </>,
  );
  const [short, long] = [...el.querySelectorAll('.kp-dropdown-menu')].map(m => m.getBoundingClientRect().width);
  expect(short).toBe(200);
  expect(long).toBeGreaterThan(200);
  expect(long).toBeLessThan(600); // si adatta al contenuto, non riempie il contenitore
});

test('oltre 6 voci il menu si ferma a 254 px e scorre', async () => {
  const el = await mount(<Playground items={8} />);
  const menu = el.querySelector('.kp-dropdown-menu') as HTMLElement;
  expect(menu.getBoundingClientRect().height).toBe(254);
  expect(menu.scrollHeight).toBeGreaterThan(menu.clientHeight);
});

test('voce raggiunta con la tastiera: anello pieno da 2px all\'interno della voce', async () => {
  const el = await mount(<StatiDellaVoce />);
  const focused = el.querySelector('.kp-dropdown-item-focused') as HTMLElement;
  const style = getComputedStyle(focused);
  expect(style.outlineStyle).toBe('solid');
  expect(style.outlineWidth).toBe('2px');
  expect(style.outlineOffset).toBe('-2px');
  expect(style.outlineColor).toBe('rgb(13, 110, 253)'); // focus-ring-color (Light) = blue/500
  expect(style.backgroundColor).toBe('color(srgb 0.423529 0.458824 0.490196 / 0.15)'); // hover grigio comune: gray-600 al 15%
});

test('voce scelta raggiunta con la tastiera: anello body-bg staccato di 4 px dal bordo', async () => {
  const el = await mount(<Playground />);
  const selected = el.querySelector('.kp-dropdown-item-selected') as HTMLElement;
  selected.classList.add('kp-dropdown-item-focused');
  const style = getComputedStyle(selected);
  expect(style.outlineColor).toBe('rgb(255, 255, 255)'); // body-bg (Light)
  expect(style.outlineOffset).toBe('-4px');
});

test('colori: senza checkbox la voce scelta è primary piena con testo bianco', async () => {
  const el = await mount(<Playground />);
  const [normal, selected] = [...el.querySelectorAll('.kp-dropdown-item')];
  expect(getComputedStyle(normal).backgroundColor).toBe('rgb(255, 255, 255)'); // body-bg
  expect(getComputedStyle(selected).backgroundColor).toBe('rgb(13, 110, 253)'); // primary = blue/500
  expect(getComputedStyle(selected).color).toBe('rgb(255, 255, 255)');
});

test('colori: con la checkbox la voce scelta ha lo sfondo normale e la checkbox primary spuntata', async () => {
  const el = await mount(<Playground showCheckbox />);
  const selected = el.querySelectorAll('.kp-dropdown-item')[1];
  expect(getComputedStyle(selected).backgroundColor).toBe('rgb(255, 255, 255)'); // body-bg
  expect(getComputedStyle(selected).color).toBe('rgb(33, 37, 41)'); // body-color
  const check = getComputedStyle(selected.querySelector('.kp-dropdown-item__check')!);
  expect(check.backgroundColor).toBe('rgb(13, 110, 253)'); // primary
  expect(check.backgroundImage).toContain('data:image/svg+xml'); // spunta bianca, come nel Checkbox
});

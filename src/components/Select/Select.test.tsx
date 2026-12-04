// Test con tastiera reale e stili veri: focus, misure come in Figma e posizione della lista.
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { composeStories } from '@storybook/react-vite';
import * as stories from './Select.stories';
import { Home, Palmtree } from 'lucide-react';
import { Select } from './Select';
import '../../styles';

const { Playground } = composeStories(stories);

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(node: React.ReactNode, style: Partial<CSSStyleDeclaration> = {}) {
  host = document.createElement('div');
  Object.assign(host.style, { width: '320px', ...style });
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(node));
  return host;
}
afterEach(() => { act(() => root?.unmount()); host?.remove(); });
const nextFrame = () => act(() => new Promise(r => requestAnimationFrame(() => r(undefined))));

test('altezze come in Figma: sm 83, md 90, lg 100', async () => {
  const el = await mount(<>{(['sm', 'md', 'lg'] as const).map(size => <Playground key={size} size={size} />)}</>);
  const [sm, md, lg] = [...el.querySelectorAll('.kp-select')].map(n => n.getBoundingClientRect().height);
  expect(sm).toBeCloseTo(83, 0);
  expect(md).toBeCloseTo(90, 0);
  expect(lg).toBeCloseTo(100, 0);
});

test("con Tab compare l'alone di focus; con Freccia giù la lista si apre 8 px sotto il campo, larga quanto il campo", async () => {
  const el = await mount(<Playground />);
  const field = el.querySelector('button.kp-field__control') as HTMLButtonElement;
  await userEvent.keyboard('{Tab}');
  expect(document.activeElement).toBe(field);
  await Promise.all(field.getAnimations().map(a => a.finished));
  const style = getComputedStyle(field);
  expect(style.outlineStyle).toBe('none');
  expect(style.boxShadow).toBe('rgba(13, 110, 253, 0.25) 0px 0px 0px 3px');

  await userEvent.keyboard('{ArrowDown}');
  await nextFrame();
  const menu = el.querySelector('.kp-dropdown-menu') as HTMLElement;
  const f = field.getBoundingClientRect();
  const m = menu.getBoundingClientRect();
  expect(Math.round(m.top - f.bottom)).toBe(8); // 8 px sotto il campo (spacer/2)
  expect(Math.round(m.left)).toBe(Math.round(f.left));
  expect(Math.round(m.width)).toBe(Math.round(f.width));
});

test('nel Select la lista è larga quanto il campo, anche sotto i 200 px; con una voce lunga si allarga', async () => {
  const el = await mount(
    <>
      <div style={{ width: 150 }}><Select label="Stretto" options={[{ value: 'a', label: 'Value 1' }]} /></div>
      <Select label="Lungo" options={[{ value: 'x', label: 'Una voce molto più lunga della larghezza del campo' }]} />
    </>,
  );
  const [narrow, wide] = [...el.querySelectorAll<HTMLButtonElement>('button.kp-field__control')];
  await userEvent.click(narrow);
  await nextFrame();
  let menu = el.querySelector('.kp-dropdown-menu') as HTMLElement;
  expect(Math.round(menu.getBoundingClientRect().width)).toBe(Math.round(narrow.getBoundingClientRect().width)); // 150, non 200
  await userEvent.click(wide);
  await nextFrame();
  menu = el.querySelector('.kp-dropdown-menu') as HTMLElement;
  expect(menu.getBoundingClientRect().width).toBeGreaterThan(wide.getBoundingClientRect().width + 1);
});

test('vicino al fondo dello schermo la lista si apre sopra il campo', async () => {
  const el = await mount(<Playground />, { position: 'fixed', bottom: '0', left: '0' });
  const field = el.querySelector('button.kp-field__control') as HTMLButtonElement;
  await userEvent.click(field);
  await nextFrame();
  const menu = el.querySelector('.kp-dropdown-menu') as HTMLElement;
  expect(menu.getBoundingClientRect().bottom).toBeLessThanOrEqual(field.getBoundingClientRect().top);
});

test('icona colorata: iconColor sul campo e sulle voci della lista', async () => {
  const options = [
    { value: 'smart', label: 'Smart working', icon: Home, iconColor: 'rgb(10, 88, 202)' },
    { value: 'ferie', label: 'Ferie', icon: Palmtree, iconColor: 'rgb(153, 53, 86)' },
  ];
  const el = await mount(<Select label="Tipo" options={options} defaultValue="smart" icon={Home} iconColor="rgb(10, 88, 202)" />);
  expect(getComputedStyle(el.querySelector('.kp-field__start')!).color).toBe('rgb(10, 88, 202)');
  await userEvent.click(el.querySelector('button.kp-field__control')!);
  await nextFrame();
  const icons = [...document.querySelectorAll<HTMLElement>('.kp-dropdown-item__icon')];
  // La voce scelta (Smart working, sul fondo blu) ha l'icona bianca come il testo; le altre il loro colore
  const text = getComputedStyle(document.querySelector('[role="option"][aria-selected="true"]')!).color;
  expect(getComputedStyle(icons[0]).color).toBe(text);
  expect(getComputedStyle(icons[0]).color).toBe('rgb(255, 255, 255)');
  expect(getComputedStyle(icons[1]).color).toBe('rgb(153, 53, 86)');
});

test('scrollToSelected: di default la lista scorre alla voce scelta; con false si apre dall\'inizio', async () => {
  const options = Array.from({ length: 20 }, (_, i) => ({ value: `v${i}`, label: `Voce ${i + 1}` }));
  const el = await mount(<><Select label="A" options={options} defaultValue="v18" /><Select label="B" options={options} defaultValue="v18" scrollToSelected={false} /></>);
  const [a, b] = [...el.querySelectorAll<HTMLElement>('[role="combobox"]')];
  const listTop = () => el.querySelector<HTMLElement>('[role="listbox"]')!.scrollTop;
  await userEvent.click(a);
  await act(() => new Promise(r => requestAnimationFrame(() => r(undefined))));
  expect(listTop()).toBeGreaterThan(0);
  await userEvent.keyboard('{Escape}');
  await userEvent.click(b);
  await act(() => new Promise(r => requestAnimationFrame(() => r(undefined))));
  expect(listTop()).toBe(0);
  // la voce scelta resta evidenziata anche se non si vede
  expect(el.querySelector('[role="option"][aria-selected="true"]')?.textContent).toContain('Voce 19');
});

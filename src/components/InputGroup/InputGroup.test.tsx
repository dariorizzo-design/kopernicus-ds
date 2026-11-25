// Test con tastiera reale e stili veri: misure, bordo in comune, raggi e focus come nel componente Figma Input Group.
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { composeStories } from '@storybook/react-vite';
import * as stories from './InputGroup.stories';
import '../../styles';

const { Playground } = composeStories(stories);

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(node: React.ReactNode) {
  host = document.createElement('div');
  host.style.width = '320px';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(node));
  return host;
}
afterEach(() => { act(() => root?.unmount()); host?.remove(); });

test('altezze come il campo (31, 38, 48) per testo, bottone con icona e bottone; altezza totale 90 in md', async () => {
  for (const addon of ['text', 'icon-button', 'button'] as const) {
    const el = await mount(<>{(['sm', 'md', 'lg'] as const).map(size => <Playground key={size} size={size} addon={addon} addonText="Value" />)}</>);
    const groups = [...el.querySelectorAll('.kp-input-group')].map(g => [...g.children].map(c => Math.round(c.getBoundingClientRect().height)));
    expect(groups).toEqual([[31, 31], [38, 38], [48, 48]]);
    expect(el.querySelectorAll('.kp-input-group-field')[1].getBoundingClientRect().height).toBeCloseTo(90, 0);
    act(() => root?.unmount()); host?.remove();
  }
});

test('addon e campo condividono il bordo; angoli esterni 8 px, interni squadrati', async () => {
  const el = await mount(<Playground />);
  const addon = el.querySelector('.kp-input-group__addon')!;
  const control = el.querySelector('.kp-field__control')!;
  expect(Math.round(control.getBoundingClientRect().left - addon.getBoundingClientRect().right)).toBe(-1);
  const a = getComputedStyle(addon);
  const c = getComputedStyle(control);
  expect([a.borderTopLeftRadius, a.borderTopRightRadius]).toEqual(['8px', '0px']);
  expect([c.borderTopLeftRadius, c.borderTopRightRadius]).toEqual(['0px', '8px']);
  expect(a.borderTopColor).toBe(c.borderTopColor); // stesso bordo form/border-color
});

test("con Tab l'alone di focus del campo sta sopra l'addon", async () => {
  const el = await mount(<Playground />);
  const control = el.querySelector<HTMLInputElement>('.kp-field__control')!;
  await userEvent.keyboard('{Tab}');
  expect(document.activeElement).toBe(control);
  await Promise.all(control.getAnimations().map(a => a.finished));
  expect(getComputedStyle(control).boxShadow).toBe('rgba(13, 110, 253, 0.25) 0px 0px 0px 3px');
  expect(getComputedStyle(el.querySelector('.kp-field')!).zIndex).toBe('5');
});

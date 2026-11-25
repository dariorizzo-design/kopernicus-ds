// Test con tastiera reale e stili veri: misure, pallino e focus come nei componenti Figma Toggle e Radio.
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { composeStories } from '@storybook/react-vite';
import * as stories from './Toggle.stories';
import * as radioStories from '../Radio/Radio.stories';
import * as radioGroupStories from '../Radio/RadioGroup.stories';
import '../../styles';

const { Playground } = composeStories(stories);
const { Playground: RadioPlayground } = composeStories(radioStories);
const { Playground: RadioGroupPlayground } = composeStories(radioGroupStories);

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(node: React.ReactNode) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(node));
  return host;
}
afterEach(() => { act(() => root?.unmount()); host?.remove(); });

test('Toggle: binario 32 × 16 arrotondato, 8 px dalla label; il pallino va a destra quando è acceso', async () => {
  const el = await mount(<><Playground /><Playground checkedState="on" /></>);
  const [off, on] = [...el.querySelectorAll('input')];
  const box = off.getBoundingClientRect();
  expect([box.width, box.height]).toEqual([32, 16]);
  expect(el.querySelector('label')!.getBoundingClientRect().left - box.right).toBe(8);
  expect(getComputedStyle(off).backgroundPositionX).toBe('0%');
  expect(getComputedStyle(on).backgroundPositionX).toBe('100%');
  expect(getComputedStyle(on).backgroundColor).toBe('rgb(13, 110, 253)'); // primary
});

test("Toggle: con Tab compare l'anello pieno da 2px, staccato di 2px", async () => {
  const el = await mount(<Playground />);
  const input = el.querySelector('input')!;
  await userEvent.keyboard('{Tab}');
  expect(document.activeElement).toBe(input);
  await Promise.all(input.getAnimations().map(a => a.finished));
  const style = getComputedStyle(input);
  expect(style.outlineStyle).toBe('solid');
  expect(style.outlineWidth).toBe('2px');
  expect(style.outlineOffset).toBe('2px');
  expect(style.borderTopColor).toBe('rgb(13, 110, 253)'); // form/focus/border-color
});

test('Radio: cerchio da 16 px, scelto in primary', async () => {
  const el = await mount(<><RadioPlayground name="a" /><RadioPlayground name="b" checkedState="on" /></>);
  const [off, on] = [...el.querySelectorAll('input')];
  const box = off.getBoundingClientRect();
  expect([box.width, box.height]).toEqual([16, 16]);
  expect(getComputedStyle(off).borderTopLeftRadius).toBe('50%');
  // un radio non scelto resta vuoto (il browser lo considera :indeterminate se il gruppo non ha scelte)
  expect(getComputedStyle(off).backgroundColor).toBe('rgb(255, 255, 255)');
  expect(getComputedStyle(off).backgroundImage).toBe('none');
  expect(getComputedStyle(on).backgroundColor).toBe('rgb(13, 110, 253)');
});

test('Radio Group: 8 px tra i radio in colonna', async () => {
  const el = await mount(<RadioGroupPlayground />);
  const [a, b] = [...el.querySelectorAll('.kp-check')].map(n => n.getBoundingClientRect());
  expect(Math.round(b.top - a.bottom)).toBe(8);
});

// Test con tastiera reale e stili veri: misure, colori e focus come nei componenti Figma Checkbox e Checkbox Group.
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { composeStories } from '@storybook/react-vite';
import * as stories from './Checkbox.stories';
import * as groupStories from './CheckboxGroup.stories';
import { Checkbox } from './Checkbox';
import { CheckboxGroup } from './CheckboxGroup';
import '../../styles';

const { Playground } = composeStories(stories);
const { Playground: Group } = composeStories(groupStories);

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

test('misure: casella 16 px con raggio 4, 8 px dalla label, label alta 19,2 px e casella centrata sulla prima riga', async () => {
  const el = await mount(<Playground />);
  const box = el.querySelector('input')!.getBoundingClientRect();
  const label = el.querySelector('label')!.getBoundingClientRect();
  expect([box.width, box.height]).toEqual([16, 16]);
  expect(getComputedStyle(el.querySelector('input')!).borderTopLeftRadius).toBe('4px');
  expect(label.left - box.right).toBe(8);
  expect(label.height).toBeCloseTo(19.2, 1);
  expect(box.top + box.height / 2).toBeCloseTo(label.top + label.height / 2, 1);
});

test("con Tab compare l'anello pieno da 2px, staccato di 2px, e il bordo di focus", async () => {
  const el = await mount(<Playground />);
  const input = el.querySelector('input')!;
  await userEvent.keyboard('{Tab}');
  expect(document.activeElement).toBe(input);
  await Promise.all(input.getAnimations().map(a => a.finished));
  const style = getComputedStyle(input);
  expect(style.outlineStyle).toBe('solid');
  expect(style.outlineWidth).toBe('2px');
  expect(style.outlineOffset).toBe('2px');
  expect(style.outlineColor).toBe('rgb(13, 110, 253)');
  expect(style.borderTopColor).toBe('rgb(13, 110, 253)'); // form/focus/border-color
  expect(style.boxShadow).toBe('none');
});

test('colori: spuntata primary, readonly secondary, non valida con label form/invalid/color', async () => {
  const el = await mount(
    <>
      <Playground checkedState="checked" />
      <Playground checkedState="checked" state="readonly" />
      <Playground state="invalid" />
    </>,
  );
  const [checked, readonly, invalid] = [...el.querySelectorAll('.kp-check')];
  expect(getComputedStyle(checked.querySelector('input')!).backgroundColor).toBe('rgb(13, 110, 253)');
  expect(getComputedStyle(readonly.querySelector('input')!).backgroundColor).toBe('rgb(108, 117, 125)'); // secondary
  expect(getComputedStyle(invalid.querySelector('input')!).borderTopColor).toBe('rgb(220, 53, 69)'); // danger
  expect(getComputedStyle(invalid.querySelector('label')!).color).toBe('rgb(176, 42, 55)'); // red/600
});

test('inline: 4 opzioni lunghe restano su una riga, senza andare a capo', async () => {
  const el = await mount(
    <div style={{ width: 200 }}>
      <CheckboxGroup label="Gruppo" layout="inline">
        {[1, 2, 3, 4].map(i => <Checkbox key={i} label={`Opzione con un testo lungo ${i}`} />)}
      </CheckboxGroup>
    </div>,
  );
  const rows = [...el.querySelectorAll('.kp-check')].map(n => Math.round(n.getBoundingClientRect().top));
  expect(new Set(rows).size).toBe(1); // tutte alla stessa altezza
  const labels = [...el.querySelectorAll('label')].map(l => l.getBoundingClientRect().height);
  expect(labels.every(h => h < 20)).toBe(true); // ogni testo su una riga sola (19,2 px)
});

test('Checkbox Group: 8 px tra etichetta e checkbox, 8 px in colonna, 16 px in riga', async () => {
  const el = await mount(<><Group /><Group layout="inline" /></>);
  const [stack, inline] = [...el.querySelectorAll('.kp-check-group')];
  const legend = stack.querySelector('legend')!.getBoundingClientRect();
  const [a, b] = [...stack.querySelectorAll('.kp-check')].map(n => n.getBoundingClientRect());
  expect(Math.round(a.top - legend.bottom)).toBe(4); // legend: 4 px di padding sotto + 4 px di margine
  expect(Math.round(b.top - a.bottom)).toBe(8);
  const [c, d] = [...inline.querySelectorAll('.kp-check')].map(n => n.getBoundingClientRect());
  expect(Math.round(d.left - c.right)).toBe(16);
});

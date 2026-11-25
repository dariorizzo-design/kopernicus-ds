// Test con gli stili veri: misure e comportamento come nel componente Figma Textarea.
import { afterEach, expect, test } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { composeStories } from '@storybook/react-vite';
import * as stories from './Textarea.stories';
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

const heights = (el: HTMLElement) => [...el.querySelectorAll('.kp-textarea')].map(n => n.getBoundingClientRect().height);

test('altezze come in Figma: sm 125, md 138, lg 160 (campo a 3 righe: 73, 86, 108)', async () => {
  const el = await mount(<>{(['sm', 'md', 'lg'] as const).map(size => <Playground key={size} size={size} />)}</>);
  const [sm, md, lg] = heights(el);
  // La label è 16 × 1.2 = 19,2 px: Figma arrotonda a 19
  expect(sm).toBeCloseTo(125, 0);
  expect(md).toBeCloseTo(138, 0);
  expect(lg).toBeCloseTo(160, 0);
  const fields = [...el.querySelectorAll('textarea')].map(t => t.getBoundingClientRect().height);
  expect(fields).toEqual([73, 86, 108]);
});

test("la riga d'aiuto c'è solo con un testo: senza aiuto la textarea è più bassa di 25 (21 + 4), con l'errore torna alta", async () => {
  const el = await mount(<><Playground /><Playground helpText={undefined} /><Playground state="invalid" /></>);
  const [withHelp, withoutHelp, invalid] = heights(el);
  expect(withHelp - withoutHelp).toBeCloseTo(25, 0);
  expect(invalid).toBe(withHelp);
});

test('si ridimensiona solo in verticale; in sola lettura non si ridimensiona', async () => {
  const el = await mount(<><Playground /><Playground state="readonly" /></>);
  const [normal, readonly] = [...el.querySelectorAll('textarea')].map(t => getComputedStyle(t).resize);
  expect(normal).toBe('vertical');
  expect(readonly).toBe('none');
});

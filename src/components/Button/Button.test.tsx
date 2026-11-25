// Test con tastiera reale (Playwright): verificano ciò che le story non possono simulare,
// come :focus-visible, che il browser attiva solo con un vero tasto Tab.
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { composeStories } from '@storybook/react-vite';
import * as buttonStories from './Button.stories';
import * as iconButtonStories from './IconButton.stories';
import '../../styles';

const { Playground } = composeStories(buttonStories);
const { Playground: IconPlayground } = composeStories(iconButtonStories);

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

for (const [name, story] of [['Button', <Playground />], ['Icon Button', <IconPlayground />]] as const) {
  test(`${name}: con Tab compare l'anello di focus pieno da 2px, staccato di 2px`, async () => {
    const el = await mount(story);
    const button = el.querySelector('button')!;
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement).toBe(button);
    expect(button.matches(':focus-visible')).toBe(true);
    const style = getComputedStyle(button);
    expect(style.outlineStyle).toBe('solid');
    expect(style.outlineWidth).toBe('2px');
    expect(style.outlineOffset).toBe('2px');
    expect(style.outlineColor).toBe('rgb(13, 110, 253)'); // focus-ring-color (Light) = blue/500
  });
}

// Test con tastiera reale (Playwright) e stili veri: verificano focus, colori e misure come in Figma.
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { composeStories } from '@storybook/react-vite';
import * as stories from './InputField.stories';
import '../../styles';

const { Playground } = composeStories(stories);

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

for (const type of ['text', 'select', 'textarea'] as const) {
  test(`${type}: con Tab compare il bordo di focus e l'alone di 3px`, async () => {
    const el = await mount(<Playground type={type} />);
    const control = el.querySelector('.kp-field__control') as HTMLElement;
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement).toBe(control);
    await Promise.all(control.getAnimations().map(a => a.finished)); // fine della transizione di Bootstrap
    const style = getComputedStyle(control);
    expect(style.outlineStyle).toBe('none'); // niente anello: solo l'alone
    expect(style.borderTopColor).toBe('rgb(13, 110, 253)'); // form/focus/border-color (Light) = blue/500
    expect(style.boxShadow).toBe('rgba(13, 110, 253, 0.25) 0px 0px 0px 3px'); // form/focus/shadow-color (Light)
  });
}

test('altezze come in Figma: sm 31, md 38, lg 48 (textarea a 3 righe: 73, 86, 108)', async () => {
  const el = await mount(
    <>
      {(['sm', 'md', 'lg'] as const).map(size => <Playground key={size} size={size} />)}
      {(['sm', 'md', 'lg'] as const).map(size => <Playground key={`s${size}`} size={size} type="select" />)}
      {(['sm', 'md', 'lg'] as const).map(size => <Playground key={`t${size}`} size={size} type="textarea" />)}
    </>,
  );
  const heights = [...el.querySelectorAll('.kp-field__control')].map(c => c.getBoundingClientRect().height);
  expect(heights).toEqual([31, 38, 48, 31, 38, 48, 73, 86, 108]);
});

test('readonly: sfondo body-tertiary-bg e bordo leggero (border-color); disabled: sfondo body-secondary-bg', async () => {
  const el = await mount(
    <>
      <Playground readOnly defaultValue="Valore" />
      <Playground disabled defaultValue="Valore" />
    </>,
  );
  const [readonly, disabled] = [...el.querySelectorAll('.kp-field__control')].map(c => getComputedStyle(c));
  expect(readonly.backgroundColor).toBe('rgb(248, 249, 250)'); // gray/100
  expect(readonly.borderTopColor).toBe('rgb(222, 226, 230)'); // gray/300
  expect(disabled.backgroundColor).toBe('rgb(233, 236, 239)'); // gray/200
  expect(disabled.color).toBe('rgb(108, 117, 125)'); // form/disabled-color = gray/600
});

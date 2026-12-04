// Test con gli stili veri: misure e colori come nel componente Figma Input Text.
import { afterEach, expect, test } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Clock } from 'lucide-react';
import { InputText } from './InputText';
import { composeStories } from '@storybook/react-vite';
import * as stories from './InputText.stories';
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

const heights = (el: HTMLElement) => [...el.querySelectorAll('.kp-input-text')].map(n => n.getBoundingClientRect().height);

test('altezze come in Figma: sm 83, md 90, lg 100', async () => {
  const el = await mount(<>{(['sm', 'md', 'lg'] as const).map(size => <Playground key={size} size={size} />)}</>);
  const [sm, md, lg] = heights(el);
  // La label è 16 × 1.2 = 19,2 px: Figma arrotonda a 19
  expect(sm).toBeCloseTo(83, 0);
  expect(md).toBeCloseTo(90, 0);
  expect(lg).toBeCloseTo(100, 0);
});

test("la riga d'aiuto c'è solo con un testo: senza aiuto il campo è più basso di 25 (21 + 4), con l'errore torna alto", async () => {
  const el = await mount(
    <>
      <Playground />
      <Playground helpText={undefined} />
      <Playground validation="invalid" />
    </>,
  );
  const [withHelp, withoutHelp, invalid] = heights(el);
  expect(withHelp - withoutHelp).toBeCloseTo(25, 0);
  expect(invalid).toBe(withHelp);
  expect(el.querySelectorAll('.kp-form-field__help')).toHaveLength(2);
});

test('colori: label body-color, aiuto body-color-secondary, feedback form/invalid/color', async () => {
  const el = await mount(<><Playground /><Playground validation="invalid" /></>);
  const [normal, invalid] = [...el.querySelectorAll('.kp-input-text')];
  expect(getComputedStyle(normal.querySelector('label')!).color).toBe('rgb(33, 37, 41)'); // gray/900
  expect(getComputedStyle(normal.querySelector('.kp-form-field__help')!).color).toBe('rgba(33, 37, 41, 0.75)');
  expect(getComputedStyle(invalid.querySelector('.kp-form-field__help')!).color).toBe('rgb(176, 42, 55)'); // red/600
});

test('icon: l\'icona sta dentro il campo, a sinistra del testo, e non cambia l\'altezza', async () => {
  const el = await mount(<><InputText label="Senza" /><InputText label="Con icona" icon={Clock} /></>);
  const [plain, withIcon] = [...el.querySelectorAll<HTMLElement>('.kp-input-text')];
  expect(withIcon.getBoundingClientRect().height).toBe(plain.getBoundingClientRect().height);
  const input = withIcon.querySelector<HTMLInputElement>('input')!;
  const icon = withIcon.querySelector('.kp-field__icon')!.getBoundingClientRect();
  const field = input.getBoundingClientRect();
  expect(icon.left).toBeGreaterThanOrEqual(field.left);
  expect(icon.right).toBeLessThan(field.left + parseFloat(getComputedStyle(input).paddingLeft));
  expect(parseFloat(getComputedStyle(input).paddingLeft)).toBeGreaterThan(parseFloat(getComputedStyle(plain.querySelector('input')!).paddingLeft));
});

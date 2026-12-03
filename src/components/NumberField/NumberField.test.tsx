// Test con stili veri: comandi, limiti, passo decimale, tastiera, sola lettura e le due disposizioni.
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { NumberField, type NumberFieldProps } from './NumberField';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(props: Partial<NumberFieldProps> = {}) {
  host = document.createElement('div');
  host.style.width = '200px';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<NumberField label="Ore" defaultValue={8} min={0} max={10} {...props} />));
  return host;
}
afterEach(() => { act(() => root?.unmount()); host?.remove(); });
const input = (el: HTMLElement) => el.querySelector('input')!;
const btn = (el: HTMLElement, name: string) => el.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`)!;

test('i comandi aumentano e diminuiscono e si fermano ai limiti', async () => {
  const onChange = vi.fn();
  const el = await mount({ onChange });
  await userEvent.click(btn(el, 'Aumenta'));
  await userEvent.click(btn(el, 'Aumenta'));
  expect(input(el).value).toBe('10');
  expect(btn(el, 'Aumenta').disabled).toBe(true); // al massimo
  expect(onChange).toHaveBeenLastCalledWith(10);
  for (let i = 0; i < 10; i++) await userEvent.click(btn(el, 'Diminuisci'));
  expect(input(el).value).toBe('0');
  expect(btn(el, 'Diminuisci').disabled).toBe(true); // al minimo
});

test('passo decimale senza errori di arrotondamento', async () => {
  const el = await mount({ defaultValue: 0.1, step: 0.2, min: undefined, max: undefined });
  await userEvent.click(btn(el, 'Aumenta'));
  expect(input(el).value).toBe('0.3');
});

test('Freccia su e giù nel campo cambiano il numero; scrivere fuori dai limiti riporta dentro all\'uscita', async () => {
  const el = await mount();
  input(el).focus();
  await userEvent.keyboard('{ArrowUp}');
  expect(input(el).value).toBe('9');
  await userEvent.clear(input(el));
  await userEvent.type(input(el), '50');
  await userEvent.tab();
  expect(input(el).value).toBe('10'); // riportato al massimo
});

test('i comandi non sono nel giro di Tab (basta il campo) e hanno un nome accessibile', async () => {
  const el = await mount();
  expect(btn(el, 'Aumenta').tabIndex).toBe(-1);
  expect(btn(el, 'Diminuisci').tabIndex).toBe(-1);
});

test('sola lettura: nessun comando; disabilitato: comandi disabilitati', async () => {
  let el = await mount({ readOnly: true });
  expect(el.querySelectorAll('button')).toHaveLength(0);
  act(() => root?.unmount());
  host?.remove();
  el = await mount({ disabled: true });
  expect([...el.querySelectorAll('button')].every(b => b.disabled)).toBe(true);
});

test('sides: − a sinistra e + a destra, alti come il campo; stacked: comandi dentro il campo', async () => {
  let el = await mount({ layout: 'sides' });
  const [minus, field, plus] = [btn(el, 'Diminuisci'), input(el), btn(el, 'Aumenta')].map(n => n.getBoundingClientRect());
  expect(minus.right).toBeLessThanOrEqual(field.left);
  expect(plus.left).toBeGreaterThanOrEqual(field.right);
  expect(Math.round(minus.height)).toBe(Math.round(field.height));
  act(() => root?.unmount());
  host?.remove();
  el = await mount({ layout: 'stacked' });
  const f = input(el).getBoundingClientRect();
  const up = btn(el, 'Aumenta').getBoundingClientRect();
  expect(up.right).toBeLessThanOrEqual(f.right);
  expect(up.left).toBeGreaterThan(f.left);
});

test('le frecce del browser sono nascoste', async () => {
  const el = await mount();
  expect(getComputedStyle(input(el)).appearance).toBe('textfield');
});

test('stacked: linea a sinistra dei comandi e tra i due, del colore del bordo del campo', async () => {
  const el = await mount();
  const stack = el.querySelector('.kp-number-field__stack')!;
  const border = getComputedStyle(input(el)).borderTopColor;
  expect(getComputedStyle(stack).borderLeftWidth).toBe('1px');
  expect(getComputedStyle(stack).borderLeftColor).toBe(border);
  expect(getComputedStyle(btn(el, 'Diminuisci')).borderTopColor).toBe(border);
});

test('disabilitato: le linee dei comandi (a sinistra e tra le due frecce) hanno lo stesso grigio, quello del bordo del campo', async () => {
  const el = await mount({ disabled: true });
  const stack = el.querySelector('.kp-number-field__stack')!;
  const left = getComputedStyle(stack).borderLeftColor;
  const middle = getComputedStyle(btn(el, 'Diminuisci')).borderTopColor;
  expect(left).toBe(middle);
  expect(left).toBe(getComputedStyle(input(el)).borderTopColor);
  expect(getComputedStyle(btn(el, 'Aumenta')).opacity).toBe('1');
});

test('stacked con validazione: l\'icona di esito sta a sinistra dei comandi, senza sovrapporsi', async () => {
  const el = await mount({ validation: 'invalid', feedback: 'Errore' });
  const icon = el.querySelector('.kp-field__validation')!.getBoundingClientRect();
  const stack = el.querySelector('.kp-number-field__stack')!.getBoundingClientRect();
  expect(icon.right).toBeLessThanOrEqual(stack.left);
});

test('disabilitato: nessuna interazione (niente click, selezione del testo, cursore del testo)', async () => {
  let el = await mount({ disabled: true });
  const box = el.querySelector('.kp-number-field__input')!;
  expect(getComputedStyle(box).pointerEvents).toBe('none');
  expect(getComputedStyle(box).userSelect).toBe('none');
  expect(getComputedStyle(input(el)).caretColor).toBe('rgba(0, 0, 0, 0)');
  expect(getComputedStyle(input(el)).cursor).toBe('default');
  act(() => root?.unmount());
  host?.remove();
  el = await mount({ disabled: true, layout: 'sides' });
  expect(getComputedStyle(el.querySelector('.kp-number-field__row')!).pointerEvents).toBe('none');
});

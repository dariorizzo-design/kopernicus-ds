// Test con stili veri: pillola, altezze come Input Field e Button, crocetta, Invio ed Esc.
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { SearchBar, type SearchBarProps } from './SearchBar';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(props: Partial<SearchBarProps> = {}) {
  host = document.createElement('div');
  host.style.width = '320px';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<SearchBar {...props} />));
  return host;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
});
const css = (el: Element) => getComputedStyle(el);

test('a pillola, con zona di ricerca e campo type=search', async () => {
  const h = await mount();
  const bar = h.querySelector('.kp-search')!;
  expect(bar.getAttribute('role')).toBe('search');
  expect(h.querySelector('input')!.type).toBe('search');
  expect(parseFloat(css(bar).borderTopLeftRadius)).toBeGreaterThan(100);
  expect(css(bar).borderTopColor).toBe('rgb(128, 135, 142)');
});

test('altezze come Input Field e Button: 31, 38 e 48 px', async () => {
  const heights: number[] = [];
  for (const size of ['sm', 'md', 'lg'] as const) {
    const h = await mount({ size });
    heights.push(Math.round(h.querySelector('.kp-search')!.getBoundingClientRect().height));
    act(() => root?.unmount());
    host?.remove();
  }
  expect(heights).toEqual([31, 38, 48]);
});

test('la crocetta compare solo con del testo e lo svuota rimettendo il focus', async () => {
  const onValueChange = vi.fn();
  const h = await mount({ onValueChange });
  expect(h.querySelector('.kp-search__clear')).toBeNull();
  const input = h.querySelector('input')!;
  await userEvent.type(input, 'ciao');
  expect(onValueChange).toHaveBeenLastCalledWith('ciao');
  await userEvent.click(h.querySelector('.kp-search__clear')!);
  expect(input.value).toBe('');
  expect(onValueChange).toHaveBeenLastCalledWith('');
  expect(document.activeElement).toBe(input);
  expect(h.querySelector('.kp-search__clear')).toBeNull();
});

test('Invio cerca con il testo, Esc svuota', async () => {
  const onSearch = vi.fn();
  const h = await mount({ onSearch });
  const input = h.querySelector('input')!;
  await userEvent.type(input, 'rossi{Enter}');
  expect(onSearch).toHaveBeenCalledWith('rossi');
  await userEvent.keyboard('{Escape}');
  expect(input.value).toBe('');
});

test('focus: bordo e alone come l\'Input Field; disabilitata senza crocetta', async () => {
  const h = await mount();
  await userEvent.click(h.querySelector('input')!);
  const bar = h.querySelector('.kp-search')!;
  expect(css(bar).borderTopColor).toBe('rgb(13, 110, 253)');
  expect(css(bar).boxShadow).not.toBe('none');
  act(() => root!.render(<SearchBar disabled defaultValue="x" />));
  expect(h.querySelector('.kp-search__clear')).toBeNull();
  expect(h.querySelector('input')!.disabled).toBe(true);
});

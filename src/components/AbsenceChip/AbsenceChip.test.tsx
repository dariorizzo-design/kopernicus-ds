// Test con stili veri: Absence Chip nelle due versioni (chip e block) e nei tre stati della richiesta.
import { afterEach, expect, test } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { AbsenceChip, type AbsenceChipProps } from './AbsenceChip';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(props: Partial<AbsenceChipProps> = {}, height = 94) {
  host = document.createElement('div');
  host.style.cssText = `width:180px;height:${height}px`;
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<AbsenceChip type="smart" {...props} />));
  return host.querySelector('button')!;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
});
const css = (el: Element) => getComputedStyle(el);

test('chip: riga alta 29 px (bordo compreso), testo e icona 14, raggio 8 con sfondo tenue; ore a destra', async () => {
  const chip = await mount({ type: 'permesso', hours: '14–16' }, 40);
  expect(chip.getBoundingClientRect().height).toBeCloseTo(29, 0);
  expect(getComputedStyle(chip).fontSize).toBe('14px');
  expect(chip.querySelector('svg')!.getBoundingClientRect().width).toBe(14);
  expect(getComputedStyle(chip).borderTopLeftRadius).toBe('8px');
  expect(getComputedStyle(chip).paddingTop).toBe('3px'); // 4 px meno il bordo
  expect(getComputedStyle(chip).paddingLeft).toBe('7px'); // 8 px meno il bordo
  expect(css(chip).backgroundColor).toBe('rgb(226, 217, 243)');
  expect(chip.querySelector('.kp-absence-chip__trailing')!.textContent).toBe('14–16');
  expect(chip.classList.contains('kp-absence-chip-block')).toBe(false);
});

test('block: stessa famiglia, prende l\'altezza del contenitore, padding 8/4/8 (bordo compreso), orario sotto il titolo', async () => {
  const block = await mount({ kind: 'block', start: '09:00', end: '13:00' });
  expect(block.getBoundingClientRect().height).toBe(94);
  expect(css(block).backgroundColor).toBe('rgb(207, 226, 255)'); // smart working: blue tenue, come il chip
  expect(parseFloat(css(block).paddingTop) + parseFloat(css(block).borderTopWidth)).toBe(8);
  expect(parseFloat(css(block).paddingBottom) + parseFloat(css(block).borderBottomWidth)).toBe(4);
  expect(parseFloat(css(block).paddingLeft) + parseFloat(css(block).borderLeftWidth)).toBe(8);
  const title = block.querySelector('.kp-absence-chip__title')!.getBoundingClientRect();
  const time = block.querySelector('.kp-absence-chip__line')!;
  expect(time.textContent).toBe('09:00 – 13:00');
  expect(time.getBoundingClientRect().top).toBeGreaterThanOrEqual(title.bottom - 1);
});

test('block in attesa: sfondo bianco e bordo tratteggiato; rifiutato: bordo continuo e titolo barrato', async () => {
  const pending = await mount({ kind: 'block', type: 'permesso', status: 'pending', start: '15:00', end: '18:00' });
  expect(css(pending).borderTopStyle).toBe('dashed');
  expect(css(pending).backgroundColor).toBe('rgb(255, 255, 255)');
  expect(pending.textContent).toContain('In attesa');
  act(() => root!.render(<AbsenceChip kind="block" type="permesso" status="rejected" />));
  expect(css(pending).borderTopStyle).toBe('solid');
  expect(css(pending.querySelector('.kp-absence-chip__title')!).textDecorationLine).toBe('line-through');
  expect(pending.textContent).toContain('Richiesta rifiutata');
});

test('block Da giustificare: senza sfondo e con "Nessuna presenza registrata"', async () => {
  const block = await mount({ kind: 'block', type: 'daGiustificare' });
  expect(css(block).backgroundColor).toBe('rgba(0, 0, 0, 0)');
  expect(block.textContent).toContain('Nessuna presenza registrata');
});

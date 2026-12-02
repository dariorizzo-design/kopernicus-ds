// Test con stili veri: stato "unjustified" della cella e chip di richiesta rifiutata (colori, barrato, seconda riga).
import { afterEach, expect, test } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { CalendarDayCell } from './CalendarDayCell';
import { AbsenceChip } from '../AbsenceChip/AbsenceChip';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(unjustified: boolean) {
  host = document.createElement('div');
  host.style.width = '180px';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () =>
    root!.render(
      <div role="grid" aria-label="t"><div role="row">
        <CalendarDayCell date="2026-11-09" appearance="tile" unjustified={unjustified} holiday weekend>
          <AbsenceChip type="ferie" status="rejected" />
        </CalendarDayCell>
      </div></div>,
    ),
  );
  return host;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  document.documentElement.removeAttribute('data-bs-theme');
});
const css = (el: Element) => getComputedStyle(el);

test('giorno non giustificato: sfondo event/yellow/bg, più forte di festivo e weekend', async () => {
  const el = await mount(true);
  expect(css(el.querySelector('[role="gridcell"]')!).backgroundColor).toBe('rgb(255, 243, 205)');
  document.documentElement.setAttribute('data-bs-theme', 'dark');
  expect(css(el.querySelector('[role="gridcell"]')!).backgroundColor).toBe('rgb(51, 39, 1)');
});

test('richiesta rifiutata: titolo barrato, seconda riga, senza sfondo, icona rossa', async () => {
  const el = await mount(false);
  const chip = el.querySelector('.kp-absence-chip')!;
  expect(css(el.querySelector('.kp-absence-chip__title')!).textDecorationLine).toBe('line-through');
  expect(el.querySelector('.kp-absence-chip__detail')!.textContent).toBe('Richiesta rifiutata');
  expect(css(chip).backgroundColor).toBe('rgba(0, 0, 0, 0)');
  expect(css(el.querySelector('.kp-absence-chip__icon')!).color).toBe('rgb(176, 42, 55)');
});

test('richiesta rifiutata in un giorno non giustificato: testo e icona gialli', async () => {
  const el = await mount(true);
  document.documentElement.setAttribute('data-bs-theme', 'dark');
  expect(css(el.querySelector('.kp-absence-chip')!).color).toBe('rgb(255, 218, 106)');
  expect(css(el.querySelector('.kp-absence-chip__icon')!).color).toBe('rgb(255, 218, 106)');
});

test('"Da giustificare": chip giallo con icona e testo, senza sfondo', async () => {
  host = document.createElement('div');
  host.style.width = '180px';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () =>
    root!.render(
      <div role="grid" aria-label="t"><div role="row">
        <CalendarDayCell date="2026-11-16" appearance="tile" unjustified>
          <AbsenceChip type="daGiustificare" />
        </CalendarDayCell>
      </div></div>,
    ),
  );
  const chip = host.querySelector('.kp-absence-chip')!;
  expect(chip.textContent).toBe('Da giustificare');
  expect(chip.querySelector('svg')).not.toBeNull();
  expect(css(chip).backgroundColor).toBe('rgba(0, 0, 0, 0)');
  document.documentElement.setAttribute('data-bs-theme', 'dark');
  expect(css(chip).color).toBe('rgb(255, 218, 106)');
});

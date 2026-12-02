// Test con stili veri: cella interattiva (click, cursore, hover), stato hover forzato e stato selected attivato a mano.
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { CalendarDayCell, type CalendarDayCellProps } from './CalendarDayCell';
import { EventChip } from '../EventChip/EventChip';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(props: Partial<CalendarDayCellProps> = {}, withChip = false) {
  host = document.createElement('div');
  host.style.width = '160px';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () =>
    root!.render(
      <div role="grid" aria-label="t"><div role="row">
        <CalendarDayCell date="2026-11-12" appearance="tile" {...props}>
          {withChip && <EventChip title="Evento" onClick={chipClick} />}
        </CalendarDayCell>
      </div></div>,
    ),
  );
  return host.querySelector<HTMLElement>('[role="gridcell"]')!;
}
const chipClick = vi.fn();
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  chipClick.mockReset();
});
const css = (el: Element) => getComputedStyle(el);

test('con onDayClick la cella è interattiva: click su tutta la cella e cursore a mano', async () => {
  const onDayClick = vi.fn();
  const cell = await mount({ onDayClick });
  expect(css(cell).cursor).toBe('pointer');
  await userEvent.click(cell, { position: { x: 100, y: 60 } }); // in un punto lontano dal numero
  expect(onDayClick).toHaveBeenCalledTimes(1);
  expect(onDayClick).toHaveBeenCalledWith('2026-11-12');
  await userEvent.click(cell.querySelector('.kp-day-tile__num')!);
  expect(onDayClick).toHaveBeenCalledTimes(2); // il numero conta una volta sola, senza doppio click
});

test('il click su un chip non è un click sul giorno', async () => {
  const onDayClick = vi.fn();
  const cell = await mount({ onDayClick }, true);
  await userEvent.click(cell.querySelector('.kp-event-chip')!);
  expect(chipClick).toHaveBeenCalledTimes(1);
  expect(onDayClick).not.toHaveBeenCalled();
});

test('selezione controllata senza onDayClick o disabilitata: niente cursore a mano e niente click', async () => {
  const plain = await mount({ selected: false });
  expect(css(plain).cursor).not.toBe('pointer');
  const onDayClick = vi.fn();
  const disabled = await mount({ onDayClick, disabled: true });
  expect(css(disabled).cursor).not.toBe('pointer');
  await userEvent.click(disabled, { force: true, position: { x: 100, y: 60 } });
  expect(onDayClick).not.toHaveBeenCalled();
});

test('hover forzato: velo sopra lo sfondo; senza hover nessun velo', async () => {
  const normal = await mount({ selected: false });
  expect(css(normal).backgroundImage).toBe('none');
  act(() => root?.unmount());
  host?.remove();
  const forced = await mount({ hover: true });
  expect(css(forced).backgroundImage).toContain('linear-gradient');
  expect(css(forced).backgroundColor).toBe('rgb(255, 255, 255)'); // lo sfondo sotto il velo non cambia
});

test('hover vero al passaggio del mouse sulla cella interattiva', async () => {
  const cell = await mount({ onDayClick: () => {} });
  // Il mouse resta dove l'ha lasciato il test precedente: lo porto prima su un punto lontano dalla cella
  const away = document.createElement('div');
  away.style.cssText = 'position:fixed;right:0;bottom:0;width:20px;height:20px';
  document.body.appendChild(away);
  await userEvent.hover(away);
  expect(css(cell).backgroundImage).toBe('none');
  away.remove();
  await userEvent.hover(cell);
  expect(css(cell).backgroundImage).toContain('linear-gradient');
});

test('selected, griglia: bordo primary di 2 px come nella tessera, e aria-selected', async () => {
  const cell = await mount({ selected: true, appearance: 'grid' });
  expect(css(cell).boxShadow).toContain('rgb(13, 110, 253)');
  expect(css(cell.querySelector('button')!).backgroundColor).toBe('rgba(0, 0, 0, 0)');
  expect(cell.getAttribute('aria-selected')).toBe('true');
});

test('selected, griglia, oggi: bordo primary e cerchio di oggi insieme', async () => {
  const cell = await mount({ selected: true, today: true, appearance: 'grid' });
  expect(css(cell).boxShadow).toContain('rgb(13, 110, 253)');
  expect(css(cell.querySelector('button')!).backgroundColor).toBe('rgb(13, 110, 253)');
});

test('selected, tessera: bordo primary', async () => {
  const cell = await mount({ selected: true, appearance: 'tile' });
  expect(css(cell).borderTopColor).toBe('rgb(13, 110, 253)');
});

test('al click la cella si seleziona da sola; controllata con selected non cambia', async () => {
  const onSelectedChange = vi.fn();
  const cell = await mount({ onSelectedChange, appearance: 'grid' });
  expect(cell.getAttribute('aria-selected')).toBeNull();
  await userEvent.click(cell, { position: { x: 100, y: 60 } });
  expect(cell.getAttribute('aria-selected')).toBe('true');
  expect(css(cell).boxShadow).toContain('rgb(13, 110, 253)');
  expect(onSelectedChange).toHaveBeenCalledWith(true);
  await userEvent.click(cell, { position: { x: 100, y: 60 } });
  expect(cell.getAttribute('aria-selected')).toBeNull();
  expect(onSelectedChange).toHaveBeenLastCalledWith(false);
  act(() => root?.unmount());
  host?.remove();
  const controlled = await mount({ selected: false, onDayClick: () => {} });
  await userEvent.click(controlled, { position: { x: 100, y: 60 } });
  expect(controlled.getAttribute('aria-selected')).toBeNull();
});

// Test con stili veri: il calendario presenze, a vista mensile, e la sua navigazione.
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { EmployeeCalendar, type EmployeeCalendarProps } from './EmployeeCalendar';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(props: Partial<EmployeeCalendarProps> = {}, width = 900) {
  host = document.createElement('div');
  host.style.width = `${width}px`;
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<EmployeeCalendar today="2026-11-26" absences={[{ date: '2026-11-26', type: 'ferie' }, { date: '2026-11-24', type: 'sede' }]} {...props} />));
  return host;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
});
const cells = (el: HTMLElement) => el.querySelectorAll('[role="gridcell"]');
const title = (el: HTMLElement) => el.querySelector('h2')!.textContent;
const next = (el: HTMLElement) => el.querySelector<HTMLElement>('[aria-label$="successivo"], [aria-label$="successiva"]')!;

test('di default mostra il mese: 42 tessere e titolo del mese', async () => {
  const el = await mount();
  expect(title(el)).toBe('Novembre 2026');
  expect(cells(el)).toHaveLength(42);
});

test('nessuna select della vista: solo il mese', async () => {
  const el = await mount();
  expect(el.querySelector('[role="combobox"]')).toBeNull();
});

test('le frecce cambiano mese e il titolo lo segue', async () => {
  const el = await mount();
  await userEvent.click(next(el));
  expect(title(el)).toBe('Dicembre 2026');
  expect(cells(el)).toHaveLength(42);
});

test('Oggi riporta al giorno corrente', async () => {
  const el = await mount();
  await userEvent.click(next(el));
  expect(title(el)).toBe('Dicembre 2026');
  await userEvent.click([...el.querySelectorAll('button')].find(b => b.textContent === 'Oggi')!);
  expect(title(el)).toBe('Novembre 2026');
});

test('selezione multipla: ogni click aggiunge o toglie un giorno non giustificato, anche passato, futuro o di un altro mese; Maiusc seleziona l\'intervallo', async () => {
  const seen: string[][] = [];
  const el = await mount({ selectionMode: 'multiple', absences: [], onSelectedDatesChange: d => seen.push(d) });
  const day = (label: string) => [...el.querySelectorAll<HTMLElement>('.kp-day-tile__num')].find(b => b.getAttribute('aria-label')!.startsWith(label))!;
  await userEvent.click(day('3 novembre')); // passato
  await userEvent.click(day('30 novembre')); // futuro
  await userEvent.click(day('31 ottobre')); // altro mese
  expect(seen.at(-1)).toEqual(['2026-10-31', '2026-11-03', '2026-11-30']);
  expect(el.querySelectorAll('.kp-day-tile-selected')).toHaveLength(3);
  await userEvent.click(day('3 novembre')); // toglie
  expect(seen.at(-1)).toEqual(['2026-10-31', '2026-11-30']);
  await userEvent.keyboard('{Shift>}');
  await userEvent.click(day('10 novembre')); // ultimo cliccato: 3 (tolto) -> parte da 3? l'ancora è 3 novembre
  await userEvent.keyboard('{/Shift}');
  expect(seen.at(-1)).toEqual(['2026-10-31', '2026-11-03', '2026-11-04', '2026-11-05', '2026-11-06', '2026-11-07', '2026-11-08', '2026-11-09', '2026-11-10', '2026-11-30']);
});

test('chip: 16 px da 1132 px di larghezza in su, 14 px sotto; sotto 842 px solo l\'icona', async () => {
  const size = (el: HTMLElement) => {
    const chip = el.querySelector('.kp-absence-chip')!;
    return [getComputedStyle(chip).fontSize, Math.round(chip.querySelector('svg')!.getBoundingClientRect().width)];
  };
  let el = await mount({}, 1132);
  expect(size(el)).toEqual(['16px', 16]);
  act(() => root?.unmount());
  host?.remove();
  el = await mount({}, 1131);
  expect(size(el)).toEqual(['14px', 14]);
  expect(getComputedStyle(el.querySelector('.kp-absence-chip__title')!).position).toBe('static'); // sopra 842 px il testo c'è
  act(() => root?.unmount());
  host?.remove();
  el = await mount({}, 800);
  expect(getComputedStyle(el.querySelector('.kp-absence-chip__title')!).position).toBe('absolute'); // solo icona
});

test('solo icona: la richiesta rifiutata nasconde anche la seconda riga, che resta nel tooltip', async () => {
  const el = await mount({ absences: [{ date: '2026-11-24', type: 'ferie', status: 'rejected' }] }, 800);
  const chip = el.querySelector('.kp-absence-chip')!;
  expect(getComputedStyle(chip.querySelector('.kp-absence-chip__detail')!).position).toBe('absolute');
  expect(chip.getAttribute('title')).toBe('Ferie · Richiesta rifiutata');
  act(() => root?.unmount());
  host?.remove();
  const wide = await mount({ absences: [{ date: '2026-11-24', type: 'ferie', status: 'rejected' }] }, 1200);
  expect(getComputedStyle(wide.querySelector('.kp-absence-chip__detail')!).position).toBe('static'); // con spazio la riga c'è
});

test('selezione multipla: un giorno già giustificato non entra nella selezione e chiede il dettaglio; rifiutato e da giustificare sì', async () => {
  const seen: string[][] = [];
  const detail: string[] = [];
  const el = await mount({
    selectionMode: 'multiple',
    absences: [
      { date: '2026-11-10', type: 'sede' },
      { date: '2026-11-11', type: 'permesso', status: 'pending' },
      { date: '2026-11-12', type: 'ferie', status: 'rejected' },
      { date: '2026-11-13', type: 'daGiustificare' },
    ],
    onSelectedDatesChange: d => seen.push(d),
    onDetailRequest: d => detail.push(d),
  });
  const day = (label: string) => [...el.querySelectorAll<HTMLElement>('.kp-day-tile__num')].find(b => b.getAttribute('aria-label')!.startsWith(label))!;
  await userEvent.click(day('10 novembre')); // presenza registrata
  await userEvent.click(day('11 novembre')); // richiesta in attesa
  expect(detail).toEqual(['2026-11-10', '2026-11-11']);
  expect(seen).toEqual([]); // la selezione non è cambiata
  await userEvent.click(day('12 novembre')); // richiesta rifiutata: scoperto
  await userEvent.click(day('13 novembre')); // da giustificare
  await userEvent.click(day('14 novembre')); // vuoto
  expect(seen.at(-1)).toEqual(['2026-11-12', '2026-11-13', '2026-11-14']);
  expect(detail).toHaveLength(2);
});

test('selezione multipla con Maiusc: nell\'intervallo non entrano i giorni già giustificati', async () => {
  const seen: string[][] = [];
  const el = await mount({
    selectionMode: 'multiple',
    absences: [{ date: '2026-11-05', type: 'sede' }, { date: '2026-11-06', type: 'permesso', status: 'pending' }],
    onSelectedDatesChange: d => seen.push(d),
  });
  const day = (label: string) => [...el.querySelectorAll<HTMLElement>('.kp-day-tile__num')].find(b => b.getAttribute('aria-label')!.startsWith(label))!;
  await userEvent.click(day('3 novembre'));
  await userEvent.keyboard('{Shift>}');
  await userEvent.click(day('9 novembre'));
  await userEvent.keyboard('{/Shift}');
  // dal 3 al 9 novembre, senza il 5 (presenza) e il 6 (richiesta in attesa)
  expect(seen.at(-1)).toEqual(['2026-11-03', '2026-11-04', '2026-11-07', '2026-11-08', '2026-11-09']);
});

test('selezione in corso: le celle dei giorni già giustificati non sono interattive; senza selezione sì', async () => {
  const detail: string[] = [];
  const el = await mount({
    selectionMode: 'multiple',
    absences: [{ date: '2026-11-05', type: 'sede' }],
    onDetailRequest: d => detail.push(d),
  });
  const cell = (label: string) => [...el.querySelectorAll<HTMLElement>('[role="gridcell"]')].find(c => c.querySelector('.kp-day-tile__num')!.getAttribute('aria-label')!.startsWith(label))!;
  // senza selezione: cella interattiva e dettaglio
  expect(cell('5 novembre').classList.contains('kp-day-tile-interactive')).toBe(true);
  await userEvent.click(cell('5 novembre').querySelector('.kp-day-tile__num')!);
  expect(detail).toEqual(['2026-11-05']);
  // con un giorno selezionato: la cella del giorno giustificato si blocca
  await userEvent.click(cell('4 novembre').querySelector('.kp-day-tile__num')!);
  const locked = cell('5 novembre');
  expect(locked.getAttribute('aria-disabled')).toBe('true');
  expect(locked.classList.contains('kp-day-tile-interactive')).toBe(false);
  expect(getComputedStyle(locked).cursor).not.toBe('pointer');
  expect((locked.querySelector('.kp-day-tile__num') as HTMLButtonElement).disabled).toBe(true);
  (locked.querySelector('.kp-absence-chip') as HTMLElement).click(); // il chip dentro non fa nulla
  locked.click(); // nemmeno la cella
  expect(detail).toEqual(['2026-11-05']); // nessun nuovo dettaglio
  // tolta la selezione, torna interattiva
  await userEvent.click(cell('4 novembre').querySelector('.kp-day-tile__num')!);
  expect(cell('5 novembre').getAttribute('aria-disabled')).toBeNull();
});

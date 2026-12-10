// Test con stili veri: misure, colori, righe alternate e hover come in Figma; scorrimento e dati dal server.
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Table, type TableColumn } from './Table';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(node: React.ReactNode, width = 720) {
  host = document.createElement('div');
  host.style.width = `${width}px`;
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(node));
  await act(() => new Promise(r => requestAnimationFrame(() => r(undefined))));
  return host;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  document.documentElement.removeAttribute('data-bs-theme');
});

interface Row { id: string; name: string; amount: number; date: string }
const ROWS: Row[] = Array.from({ length: 30 }, (_, i) => ({ id: String(i), name: `Value ${i + 1}`, amount: 1000 + i * 10.5, date: '2026-10-12' }));
const COLS: TableColumn<Row>[] = [
  { key: 'name', header: 'Nome', sortable: true },
  { key: 'amount', header: 'Importo', type: 'amount', sortable: true },
  { key: 'date', header: 'Data', type: 'date' },
];
const cells = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('tbody tr')].map(tr => [...tr.children] as HTMLElement[]);

test('misure e testo come in Figma: righe 49, padding 8, intestazione 16 medium, dati 16 secondary', async () => {
  const el = await mount(<Table caption="T" columns={COLS} rows={ROWS} selectable defaultPageSize={10} />);
  const th = el.querySelector<HTMLElement>('thead th:nth-child(2)')!;
  const td = cells(el)[0][1];
  expect(th.getBoundingClientRect().height).toBe(49);
  expect(td.getBoundingClientRect().height).toBe(49);
  expect(getComputedStyle(td).padding).toBe('8px');
  expect([getComputedStyle(th).fontSize, getComputedStyle(th).fontWeight, getComputedStyle(th).color]).toEqual(['16px', '500', 'rgb(33, 37, 41)']);
  expect([getComputedStyle(td).fontWeight, getComputedStyle(td).color]).toEqual(['400', 'rgba(33, 37, 41, 0.75)']);
  expect(el.querySelector<HTMLElement>('th.kp-table__check')!.getBoundingClientRect().width).toBe(32);
});

test('righe alternate dalla prima e hover come in Figma', async () => {
  const el = await mount(<Table caption="T" columns={COLS} rows={ROWS} defaultPageSize={10} />);
  const [first, second] = cells(el);
  expect(getComputedStyle(first[0]).backgroundColor).toBe('rgb(248, 249, 250)'); // body-tertiary-bg
  expect(getComputedStyle(second[0]).backgroundColor).toBe('rgb(255, 255, 255)'); // body-bg
  await userEvent.hover(second[0]);
  expect(getComputedStyle(second[0]).backgroundColor).toBe('color(srgb 0.423529 0.458824 0.490196 / 0.15)'); // hover grigio comune: gray-600 al 15%
  await userEvent.hover(first[0]);
  expect(getComputedStyle(first[0]).backgroundColor).toBe('color(srgb 0.423529 0.458824 0.490196 / 0.15)'); // hover grigio comune
  await userEvent.unhover(first[0]);
});

test('importi a destra (anche l\'intestazione) scritti "€ 1.000,00"; date gg/mm/aaaa', async () => {
  const el = await mount(<Table caption="T" columns={COLS} rows={ROWS} defaultPageSize={10} />);
  const amount = cells(el)[0][1];
  expect(amount.textContent).toBe('€ 1.000,00');
  expect(getComputedStyle(amount).textAlign).toBe('right');
  expect(getComputedStyle(el.querySelector('thead th:nth-child(2)')!).textAlign).toBe('right');
  expect(cells(el)[0][2].textContent).toBe('12/10/2026');
});

test('ordinamento: icona che cambia e righe in ordine', async () => {
  const el = await mount(<Table caption="T" columns={COLS} rows={ROWS} defaultPageSize={10} />);
  const button = el.querySelector<HTMLButtonElement>('thead th:nth-child(2) button')!;
  await userEvent.click(button);
  await userEvent.click(button); // decrescente
  expect(cells(el)[0][1].textContent).toBe('€ 1.304,50');
  expect(el.querySelector('thead th:nth-child(2)')!.getAttribute('aria-sort')).toBe('descending');
  const icon = button.querySelector('svg')!;
  expect(icon.getBoundingClientRect().width).toBe(16);
  expect(icon.classList.toString()).toContain('chevron-down');
});

test('paginazione sotto a destra, a 16 px', async () => {
  const el = await mount(<Table caption="T" columns={COLS} rows={ROWS} defaultPageSize={10} />);
  const table = el.querySelector('table')!.getBoundingClientRect();
  const pag = el.querySelector('.kp-pagination')!.getBoundingClientRect();
  expect(pag.top - table.bottom).toBe(16);
  expect(Math.round(pag.right)).toBe(Math.round(el.getBoundingClientRect().right));
  expect(el.querySelectorAll('tbody tr')).toHaveLength(10);
});

test('più larga dello spazio: scorre e l\'area si raggiunge con Tab', async () => {
  const many: TableColumn<Row>[] = Array.from({ length: 12 }, (_, i) => ({ key: `name${i}`, header: `Colonna lunga ${i + 1}`, value: r => r.name }));
  const el = await mount(<Table caption="Larga" columns={many} rows={ROWS.slice(0, 3)} showPagination={false} />, 320);
  const scroll = el.querySelector<HTMLElement>('.kp-table__scroll')!;
  expect(scroll.scrollWidth).toBeGreaterThan(scroll.clientWidth);
  expect(scroll.getAttribute('tabindex')).toBe('0');
  expect(scroll.getAttribute('aria-label')).toBe('Larga');
});

test('dati dal server (total): mostra le righe date e segnala ordine e pagina', async () => {
  const onSort = vi.fn();
  const onPage = vi.fn();
  const el = await mount(
    <Table caption="T" columns={COLS} rows={ROWS.slice(0, 10)} total={4585} defaultPageSize={10} onSortChange={onSort} onPageChange={onPage} />,
  );
  expect(el.querySelector('.kp-pagination__range')!.textContent).toBe('1-10di 4585');
  await userEvent.click(el.querySelector<HTMLButtonElement>('thead th:nth-child(1) button')!);
  expect(onSort).toHaveBeenLastCalledWith({ key: 'name', direction: 'ascending' });
  expect(cells(el)[0][0].textContent).toBe('Value 1'); // non riordina da sé
  await userEvent.click(el.querySelector<HTMLButtonElement>('button[aria-label="Pagina successiva"]')!);
  expect(onPage).toHaveBeenLastCalledWith(2);
});

test('in Dark: righe alternate e intestazione con i colori Dark', async () => {
  document.documentElement.setAttribute('data-bs-theme', 'dark');
  const el = await mount(<Table caption="T" columns={COLS} rows={ROWS} defaultPageSize={10} />);
  expect(getComputedStyle(cells(el)[0][0]).backgroundColor).toBe('rgb(43, 48, 53)');
  expect(getComputedStyle(el.querySelector('thead th')!).backgroundColor).toBe('rgb(33, 37, 41)');
});

test('onRowClick: la riga è cliccabile e apribile da tastiera; i controlli dentro non la aprono', async () => {
  const fn = vi.fn();
  const el = await mount(<Table caption="T" columns={COLS} rows={ROWS} selectable defaultPageSize={5} onRowClick={fn} />);
  const rows = [...el.querySelectorAll<HTMLElement>('tbody tr')];
  expect(getComputedStyle(rows[0]).cursor).toBe('pointer');
  await userEvent.click(rows[1].children[1] as HTMLElement);
  expect(fn).toHaveBeenCalledTimes(1);
  expect(fn.mock.calls[0][0].id).toBe('1');
  await userEvent.click(rows[2].querySelector('input[type="checkbox"]')!); // la checkbox seleziona, non apre
  expect(fn).toHaveBeenCalledTimes(1);
  rows[3].focus();
  await userEvent.keyboard('{Enter}');
  expect(fn).toHaveBeenCalledTimes(2);
  expect(fn.mock.calls[1][0].id).toBe('3');
});

test('senza onRowClick le righe non sono cliccabili né focalizzabili', async () => {
  const el = await mount(<Table caption="T" columns={COLS} rows={ROWS} defaultPageSize={5} />);
  const tr = el.querySelector<HTMLElement>('tbody tr')!;
  expect(tr.getAttribute('tabindex')).toBeNull();
  expect(getComputedStyle(tr).cursor).not.toBe('pointer');
});

test('intestazione ferma: i titoli si agganciano in alto (con la distanza data) e la tabella non scorre di lato', async () => {
  const el = await mount(<Table caption="T" columns={COLS} rows={ROWS} stickyHeader stickyTop="64px" defaultPageSize={5} />);
  const th = el.querySelector<HTMLElement>('thead th')!;
  expect(getComputedStyle(th).position).toBe('sticky');
  expect(getComputedStyle(th).top).toBe('64px');
  expect(getComputedStyle(el.querySelector('.kp-table__scroll')!).overflowX).toBe('visible');
});

test('senza stickyHeader i titoli non sono agganciati e la tabella può scorrere di lato', async () => {
  const el = await mount(<Table caption="T" columns={COLS} rows={ROWS} defaultPageSize={5} />);
  expect(getComputedStyle(el.querySelector('thead th')!).position).not.toBe('sticky');
  expect(getComputedStyle(el.querySelector('.kp-table__scroll')!).overflowX).toBe('auto');
});

// Test con stili veri: misure come in Figma (riga alta 31, 8 px tra le parti) e intervallo.
import { afterEach, expect, test } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Pagination } from './Pagination';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(node: React.ReactNode) {
  host = document.createElement('div');
  host.style.padding = '24px';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(node));
  return host;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
});

test('come in Figma: riga alta 31, select largo 160, 8 px tra le parti e 4 tra le frecce', async () => {
  const el = await mount(<Pagination total={4585} />);
  const nav = el.querySelector<HTMLElement>('.kp-pagination')!;
  expect(nav.getBoundingClientRect().height).toBe(31);
  const size = el.querySelector<HTMLElement>('.kp-pagination__size')!;
  const range = el.querySelector<HTMLElement>('.kp-pagination__range')!;
  const arrows = [...el.querySelectorAll<HTMLElement>('.kp-pagination__nav .kp-btn')];
  expect(size.getBoundingClientRect().width).toBe(160);
  expect(size.getBoundingClientRect().height).toBe(31);
  expect(range.getBoundingClientRect().height).toBe(31);
  expect(range.getBoundingClientRect().left - size.getBoundingClientRect().right).toBe(8);
  expect(arrows[0].getBoundingClientRect().left - range.getBoundingClientRect().right).toBe(8);
  expect(arrows[1].getBoundingClientRect().left - arrows[0].getBoundingClientRect().right).toBe(4);
  expect(arrows.map(a => a.getBoundingClientRect().width)).toEqual([31, 31]);
});

test('intervallo: "1-25" medium body-color, "di 4585" secondary; bordo border-color e raggio 8', async () => {
  const el = await mount(<Pagination total={4585} />);
  const range = el.querySelector<HTMLElement>('.kp-pagination__range')!;
  const current = el.querySelector<HTMLElement>('.kp-pagination__current')!;
  const total = el.querySelector<HTMLElement>('.kp-pagination__total')!;
  expect(current.textContent).toBe('1-25');
  expect(total.textContent).toBe('di 4585');
  expect([getComputedStyle(current).fontWeight, getComputedStyle(current).color]).toEqual(['500', 'rgb(33, 37, 41)']);
  expect(getComputedStyle(total).color).toBe('rgba(33, 37, 41, 0.75)');
  const s = getComputedStyle(range);
  expect([s.borderTopColor, s.borderTopLeftRadius, s.fontSize]).toEqual(['rgb(222, 226, 230)', '8px', '14px']);
});

test('numeri all\'italiana e totale vuoto', async () => {
  const el = await mount(
    <>
      <Pagination total={125000} defaultPage={2} defaultPageSize={100} />
      <Pagination total={0} />
    </>,
  );
  const [a, b] = [...el.querySelectorAll('.kp-pagination__range')];
  expect(a.textContent).toBe('101-200di 125.000');
  expect(b.textContent).toBe('0-0di 0');
  const arrows = [...el.querySelectorAll('.kp-pagination')[1].querySelectorAll<HTMLButtonElement>('button.kp-btn')];
  expect(arrows.every(btn => btn.disabled)).toBe(true);
});

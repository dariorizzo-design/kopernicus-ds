// Test con stili veri: misure, testo, colori e pallino di stato come in Figma.
import { afterEach, expect, test } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Avatar, initialsOf } from './Avatar';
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
  document.documentElement.removeAttribute('data-bs-theme');
});
const all = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('.kp-avatar')];

test('taglie come in Figma: 32 / 40 / 48, testo 14 / 16 / 20 (lg medium)', async () => {
  const el = await mount(<>{(['sm', 'md', 'lg'] as const).map(s => <Avatar key={s} size={s} initials="AB" />)}</>);
  const [sm, md, lg] = all(el);
  expect([sm, md, lg].map(a => a.getBoundingClientRect().width)).toEqual([32, 40, 48]);
  expect([sm, md, lg].map(a => a.getBoundingClientRect().height)).toEqual([32, 40, 48]);
  expect([sm, md, lg].map(a => getComputedStyle(a).fontSize)).toEqual(['14px', '16px', '20px']);
  expect(getComputedStyle(lg).fontWeight).toBe('500');
  expect(getComputedStyle(sm).fontWeight).toBe('400');
});

test('colori: blue = primary tenue, teal = token avatar/teal; bordo 1 px dentro il cerchio', async () => {
  const el = await mount(
    <>
      <Avatar color="blue" initials="AB" />
      <Avatar color="teal" initials="AB" />
    </>,
  );
  const [blue, teal] = all(el);
  const b = getComputedStyle(blue);
  expect([b.backgroundColor, b.color]).toEqual(['rgb(207, 226, 255)', 'rgb(5, 44, 101)']);
  expect(getComputedStyle(blue, '::after').boxShadow).toBe('rgb(158, 197, 254) 0px 0px 0px 1px inset');
  expect(getComputedStyle(teal).backgroundColor).toBe('rgb(210, 244, 234)'); // teal/100
});

test('immagine senza foto: icona segnaposto 16 / 20 / 24 su body-tertiary-bg', async () => {
  const el = await mount(<>{(['sm', 'md', 'lg'] as const).map(s => <Avatar key={s} size={s} type="image" />)}</>);
  const sizes = all(el).map(a => a.querySelector('svg')!.getBoundingClientRect().width);
  expect(sizes).toEqual([16, 20, 24]);
  expect(getComputedStyle(all(el)[0]).backgroundColor).toBe('rgb(248, 249, 250)'); // gray/100
});

test('foto ritagliata nel cerchio, con il bordo sopra', async () => {
  const el = await mount(<Avatar type="image" size="lg" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />);
  const img = el.querySelector<HTMLImageElement>('.kp-avatar__img')!;
  expect(img.getBoundingClientRect().width).toBe(48);
  expect(getComputedStyle(img).borderRadius).toBe('50%');
  expect(getComputedStyle(img).objectFit).toBe('cover');
});

test('stato: pallino 12 / 14 / 16 px che sporge di 2 px in basso a destra, bordo 2 px body-bg', async () => {
  const el = await mount(<>{(['sm', 'md', 'lg'] as const).map(s => <Avatar key={s} size={s} initials="AB" status="online" />)}</>);
  const expected = [12, 14, 16];
  all(el).forEach((a, i) => {
    const dot = a.querySelector<HTMLElement>('.kp-avatar__status')!;
    const r = dot.getBoundingClientRect();
    const box = a.getBoundingClientRect();
    expect(r.width).toBe(expected[i]);
    expect(r.right - box.right).toBe(2);
    expect(r.bottom - box.bottom).toBe(2);
    const s = getComputedStyle(dot);
    expect([s.backgroundColor, s.borderTopWidth, s.borderTopColor]).toEqual(['rgb(25, 135, 84)', '2px', 'rgb(255, 255, 255)']);
  });
});

test('iniziali dal nome', () => {
  expect(initialsOf('Anna Bianchi')).toBe('AB');
  expect(initialsOf('anna maria bianchi')).toBe('AB');
  expect(initialsOf('Marco')).toBe('M');
  expect(initialsOf('  ')).toBe('');
});

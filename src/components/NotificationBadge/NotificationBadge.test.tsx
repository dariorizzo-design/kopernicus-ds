// Test con stili veri: misure e colori come in Figma, posizione sui bottoni.
import { afterEach, expect, test } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Bell } from 'lucide-react';
import { NotificationBadge } from './NotificationBadge';
import { Button } from '../Button/Button';
import { IconButton } from '../Button/IconButton';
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

test('number come in Figma: alto 20 e largo almeno 20, padding 0 6, pillola danger, bordo bianco 1 px, numero 12 px bianco in grassetto', async () => {
  const el = await mount(<NotificationBadge count={4} />);
  const badge = el.querySelector<HTMLElement>('.kp-notification-badge')!;
  const r = badge.getBoundingClientRect();
  expect(r.height).toBe(20);
  expect(r.width).toBeGreaterThanOrEqual(20); // con una cifra ~21-22 (in Figma 21)
  expect(r.width).toBeLessThan(23);
  const s = getComputedStyle(badge);
  expect(s.minWidth).toBe('20px');
  expect(s.padding).toBe('0px 6px');
  expect(s.backgroundColor).toBe('rgb(220, 53, 69)'); // danger = red/500
  expect([s.borderTopWidth, s.borderTopColor]).toEqual(['1px', 'rgb(255, 255, 255)']);
  expect([s.color, s.fontSize, s.fontWeight]).toEqual(['rgb(255, 255, 255)', '12px', '700']);
  expect(parseFloat(s.borderTopLeftRadius)).toBeGreaterThanOrEqual(10);
});

test('il numero allarga la pillola; oltre 99 diventa "99+"', async () => {
  const el = await mount(
    <>
      <NotificationBadge count={27} />
      <NotificationBadge count={150} />
    </>,
  );
  const [two, many] = [...el.querySelectorAll<HTMLElement>('.kp-notification-badge')];
  expect(two.getBoundingClientRect().width).toBeGreaterThan(20);
  expect(two.getBoundingClientRect().height).toBe(20);
  expect(many.firstChild?.textContent).toBe('99+');
});

test('dot: pallino da 12 px danger con bordo bianco, anche in Dark', async () => {
  document.documentElement.setAttribute('data-bs-theme', 'dark');
  const el = await mount(<NotificationBadge type="dot" />);
  const dot = el.querySelector<HTMLElement>('.kp-notification-badge')!;
  const r = dot.getBoundingClientRect();
  expect([r.width, r.height]).toEqual([12, 12]);
  const s = getComputedStyle(dot);
  expect([s.backgroundColor, s.borderTopColor, s.borderTopLeftRadius]).toEqual(['rgb(220, 53, 69)', 'rgb(255, 255, 255)', '50%']);
});

test('sui bottoni: il numero sporge di 10 px in alto e 11 a destra, il pallino di 6 e 7', async () => {
  const el = await mount(
    <div className="d-flex gap-5">
      <Button notification={4}>Button</Button>
      <IconButton icon={Bell} label="Notifiche" notification={4} />
      <IconButton icon={Bell} label="Notifiche" notification="dot" />
    </div>,
  );
  const [b1, b2, b3] = [...el.querySelectorAll<HTMLElement>('.kp-btn')];
  for (const [btn, top, right] of [[b1, 10, 11], [b2, 10, 11], [b3, 6, 7]] as const) {
    const b = btn.getBoundingClientRect();
    const badge = btn.querySelector('.kp-notification-badge')!.getBoundingClientRect();
    expect(b.top - badge.top).toBeCloseTo(top, 0);
    expect(badge.right - b.right).toBeCloseTo(right, 0);
  }
});

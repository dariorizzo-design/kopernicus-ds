// Test con stili veri: misure e colori come nei componenti Figma Card, Card Header e Card Footer, in Light e Dark.
import { afterEach, expect, test } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { CircleUser } from 'lucide-react';
import { Card } from './Card';
import { Button } from '../Button/Button';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(node: React.ReactNode, width = 576) {
  host = document.createElement('div');
  host.style.width = `${width}px`;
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

const full = (
  <Card title="Card title" icon={CircleUser} subtitle="Card subtitle" text="Some quick example text." infoText="Informative text" actions={<Button>Button</Button>} />
);

test('card: larga quanto il contenitore, bordo 1 traslucido, raggio 8, ombra shadow-sm', async () => {
  const el = await mount(full);
  const card = el.querySelector<HTMLElement>('.kp-card')!;
  expect(card.getBoundingClientRect().width).toBe(576);
  const s = getComputedStyle(card);
  expect([s.borderTopWidth, s.borderTopColor, s.borderTopLeftRadius, s.boxShadow, s.backgroundColor]).toEqual([
    '1px', 'rgba(0, 0, 0, 0.176)', '8px', 'rgba(0, 0, 0, 0.075) 0px 2px 4px 0px', 'rgb(255, 255, 255)',
  ]);
});

test('intestazione: alta 41 (padding 8/16 + bordo), icona 24 primary a 8 px dal titolo h5 20/24 medium', async () => {
  const el = await mount(full);
  const header = el.querySelector<HTMLElement>('.kp-card__header')!;
  expect(header.getBoundingClientRect().height).toBe(41);
  expect(getComputedStyle(header).padding).toBe('8px 16px');
  const icon = header.querySelector('svg')!.getBoundingClientRect();
  const title = header.querySelector('h3')!;
  expect([icon.width, icon.height]).toEqual([24, 24]);
  expect(title.getBoundingClientRect().left - icon.right).toBe(8);
  const t = getComputedStyle(title);
  expect([t.fontSize, t.lineHeight, t.fontWeight, t.marginBottom]).toEqual(['20px', '24px', '500', '0px']);
  expect(getComputedStyle(header.querySelector('.kp-card__icon')!).color).toBe('rgb(13, 110, 253)');
});

test('contenuto: padding 16, 8 px tra sottotitolo e testo, 24 px prima del contenuto extra', async () => {
  const el = await mount(
    <Card subtitle="Card subtitle" text="Testo">
      <div className="extra">Value 1</div>
    </Card>,
  );
  const body = el.querySelector<HTMLElement>('.kp-card__body')!;
  expect(getComputedStyle(body).padding).toBe('16px');
  const sub = el.querySelector('.kp-card__subtitle')!.getBoundingClientRect();
  const text = el.querySelector('.kp-card__text')!.getBoundingClientRect();
  const extra = el.querySelector('.extra')!.getBoundingClientRect();
  expect(text.top - sub.bottom).toBe(8);
  expect(extra.top - text.bottom).toBe(24);
  const s = getComputedStyle(el.querySelector('.kp-card__subtitle')!);
  expect([s.fontSize, s.fontWeight, s.color]).toEqual(['16px', '500', 'rgba(33, 37, 41, 0.75)']);
  expect(el.querySelector('.kp-card__header, .kp-card__footer')).toBeNull(); // senza titolo e piede non si mostrano
});

test('piede: alto 55 (padding 8/16 + bottone 38 + bordo), testo small grigio a sinistra, bottoni a destra', async () => {
  const el = await mount(full);
  const footer = el.querySelector<HTMLElement>('.kp-card__footer')!;
  expect(footer.getBoundingClientRect().height).toBe(55);
  const info = getComputedStyle(footer.querySelector('.kp-card__info')!);
  expect([info.fontSize, info.lineHeight, info.color]).toEqual(['14px', '21px', 'rgba(33, 37, 41, 0.75)']);
  const btn = footer.querySelector('button')!.getBoundingClientRect();
  expect(footer.getBoundingClientRect().right - btn.right).toBe(16);
});

test('solo bottoni nel piede: stanno a destra', async () => {
  const el = await mount(<Card text="Testo" actions={<Button>Button</Button>} />);
  const footer = el.querySelector<HTMLElement>('.kp-card__footer')!;
  expect(footer.getBoundingClientRect().right - footer.querySelector('button')!.getBoundingClientRect().right).toBe(16);
});

test('mobile: a 343 px la card non esce dal contenitore', async () => {
  const el = await mount(full, 343);
  expect(el.querySelector('.kp-card')!.getBoundingClientRect().width).toBe(343);
});

test('colori in Dark: sfondo gray/900, bordo traslucido chiaro, testo gray/300', async () => {
  document.documentElement.setAttribute('data-bs-theme', 'dark');
  const el = await mount(full);
  const s = getComputedStyle(el.querySelector('.kp-card')!);
  expect([s.backgroundColor, s.borderTopColor, s.color]).toEqual(['rgb(33, 37, 41)', 'rgba(255, 255, 255, 0.15)', 'rgb(222, 226, 230)']);
});

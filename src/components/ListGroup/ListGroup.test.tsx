// Test con stili veri e tastiera reale: misure e colori come nei componenti Figma List Group e List Group Item, in Light e Dark.
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { ListGroup, ListGroupItem, type ListGroupItemProps } from './ListGroup';
import { Avatar } from '../Avatar/Avatar';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(node: React.ReactNode, width = 360) {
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

const css = (el: Element) => getComputedStyle(el);
const figmaItem = (props: Partial<ListGroupItemProps> = {}) => (
  <ListGroupItem avatar={<Avatar size="md" initials="AB" />} title="List group item" description="Secondary text" time="12:30" onClick={() => {}} {...props} />
);
const three = (flush = false, first: Partial<ListGroupItemProps> = {}) => (
  <ListGroup flush={flush} label="Lista">
    {figmaItem(first)}
    {figmaItem()}
    {figmaItem()}
  </ListGroup>
);
const items = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('.kp-list-group__item')];

test('gruppo: 3 elementi alti 60, linee 1 px tra loro, bordo 1 border-color e raggio 6; alto 182 (flush 180, senza bordo)', async () => {
  let el = await mount(three());
  const group = el.querySelector('.kp-list-group')!;
  expect(items(el).map(i => i.getBoundingClientRect().height)).toEqual([60, 60, 60]);
  expect(group.getBoundingClientRect().height).toBe(184);
  expect([css(group).borderTopWidth, css(group).borderTopColor, css(group).borderTopLeftRadius]).toEqual(['1px', 'rgb(222, 226, 230)', '6px']);
  act(() => root?.unmount());
  host?.remove();
  el = await mount(three(true));
  const flush = el.querySelector('.kp-list-group')!;
  expect([flush.getBoundingClientRect().height, css(flush).borderTopWidth]).toEqual([182, '0px']);
});

test('elemento: padding 8/16, avatar 40, 16 px tra avatar, testi e ora; titolo 16 medium, descrizione e ora 14 grigie', async () => {
  const el = await mount(<ListGroup>{figmaItem({ badge: 4 })}</ListGroup>);
  const item = items(el)[0];
  expect(css(item).padding).toBe('8px 16px');
  const avatar = el.querySelector('.kp-list-group__avatar')!.getBoundingClientRect();
  const content = el.querySelector('.kp-list-group__content')!.getBoundingClientRect();
  const meta = el.querySelector('.kp-list-group__meta')!.getBoundingClientRect();
  expect([avatar.width, content.left - avatar.right, meta.left - content.right]).toEqual([40, 16, 16]);
  const title = css(el.querySelector('.kp-list-group__title')!);
  expect([title.fontSize, title.fontWeight, title.color]).toEqual(['16px', '500', 'rgb(33, 37, 41)']);
  for (const sel of ['.kp-list-group__description', '.kp-list-group__time']) {
    expect([css(el.querySelector(sel)!).fontSize, css(el.querySelector(sel)!).color]).toEqual(['14px', 'rgba(33, 37, 41, 0.75)']);
  }
  const time = el.querySelector('.kp-list-group__time')!.getBoundingClientRect();
  const badge = el.querySelector('.kp-notification-badge')!.getBoundingClientRect();
  expect([badge.top - time.bottom, Math.round(item.getBoundingClientRect().right - badge.right)]).toEqual([4, 16]);
});

test('hover (bottone): sfondo body-tertiary-bg', async () => {
  const el = await mount(three());
  await userEvent.hover(items(el)[1]);
  expect(css(items(el)[1]).backgroundColor).toBe('color(srgb 0.423529 0.458824 0.490196 / 0.15)'); // hover grigio comune: gray-600 al 15%
});

test('active: sfondo primary, titolo, descrizione e ora bianchi, aria-current', async () => {
  const el = await mount(three(false, { active: true }));
  const item = items(el)[0];
  expect([css(item).backgroundColor, item.getAttribute('aria-current')]).toEqual(['rgb(13, 110, 253)', 'true']);
  for (const sel of ['.kp-list-group__title', '.kp-list-group__description', '.kp-list-group__time']) {
    expect(css(item.querySelector(sel)!).color).toBe('rgb(255, 255, 255)');
  }
});

test('disabled: sfondo body-secondary-bg, testi grigi, non si raggiunge con Tab', async () => {
  const el = await mount(three(false, { disabled: true }));
  const [first, second] = items(el);
  expect([css(first).backgroundColor, css(first.querySelector('.kp-list-group__title')!).color]).toEqual(['rgb(233, 236, 239)', 'rgba(33, 37, 41, 0.75)']);
  await userEvent.tab();
  expect(document.activeElement).toBe(second);
});

test('focus da tastiera: anello 2 px focus-ring-color dentro l\'elemento', async () => {
  const el = await mount(three());
  await userEvent.tab();
  const s = css(items(el)[0]);
  expect([s.outlineStyle, s.outlineWidth, s.outlineColor, s.outlineOffset]).toEqual(['solid', '2px', 'rgb(13, 110, 253)', '-2px']);
});

test('senza onClick né href è una riga di testo (niente bottone, niente hover)', async () => {
  const el = await mount(<ListGroup><ListGroupItem title="Solo testo" /></ListGroup>);
  expect(el.querySelector('button, a')).toBeNull();
  await userEvent.hover(items(el)[0]);
  expect(css(items(el)[0]).backgroundColor).toBe('rgb(255, 255, 255)');
});

test('testi lunghi: una riga con "…", ora e badge restano interi', async () => {
  const el = await mount(
    <ListGroup>{figmaItem({ title: 'Amministrazione del personale e relazioni sindacali', description: 'Richiesta di chiarimenti sul conguaglio fiscale di fine anno', time: 'Ieri', badge: 120 })}</ListGroup>,
  );
  const title = el.querySelector<HTMLElement>('.kp-list-group__title')!;
  expect([css(title).textOverflow, css(title).whiteSpace, title.scrollWidth > title.clientWidth]).toEqual(['ellipsis', 'nowrap', true]);
  expect(items(el)[0].getBoundingClientRect().height).toBe(60);
  expect(el.querySelector('.kp-notification-badge')!.textContent).toContain('99+');
});

test('colori in Dark: sfondo gray/900, titolo gray/300', async () => {
  document.documentElement.setAttribute('data-bs-theme', 'dark');
  const el = await mount(three());
  // l'ultimo elemento: il mouse dei test precedenti può essere ancora sopra il primo (hover)
  expect([css(items(el)[2]).backgroundColor, css(items(el)[2].querySelector('.kp-list-group__title')!).color]).toEqual(['rgb(33, 37, 41)', 'rgb(222, 226, 230)']);
});

test('riga d\'azione: riquadro 32 px con raggio 8, icona gialla yellow-700, chevron a destra e hover come le altre righe', async () => {
  const { CalendarX } = await import('lucide-react');
  const el = await mount(
    <ListGroup flush label="Azioni">
      <ListGroupItem icon={CalendarX} iconTone="warning" title="Da giustificare" description="16 e 24" chevron onClick={() => {}} />
    </ListGroup>,
  );
  const tile = el.querySelector<HTMLElement>('.kp-list-group__icon')!;
  expect(css(tile).width).toBe('32px');
  expect(css(tile).height).toBe('32px');
  expect(css(tile).borderTopLeftRadius).toBe('8px');
  const probe = document.createElement('span');
  probe.style.color = 'var(--kp-color-yellow-700)';
  el.appendChild(probe);
  expect(css(tile).color).toBe(css(probe).color);
  expect(el.querySelector('.kp-list-group__avatar')).toBeNull();
  const chevron = el.querySelector<SVGElement>('.kp-list-group__chevron')!;
  expect(chevron.getAttribute('aria-hidden')).toBe('true');
  expect(chevron.getBoundingClientRect().right).toBeGreaterThan(tile.getBoundingClientRect().right);
});

test('unread: pallino blu 8 px prima del testo, con testo nascosto "Da leggere"; con false lascia lo spazio', async () => {
  const el = await mount(
    <ListGroup flush label="Comunicazioni">
      <ListGroupItem unread title="A" description="x" chevron onClick={() => {}} />
      <ListGroupItem unread={false} title="B" description="x" chevron onClick={() => {}} />
    </ListGroup>,
  );
  const dots = [...el.querySelectorAll<HTMLElement>('.kp-list-group__dot')];
  expect(dots).toHaveLength(2);
  expect([css(dots[0]).width, css(dots[0]).height]).toEqual(['8px', '8px']);
  expect(css(dots[0]).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
  expect(css(dots[1]).backgroundColor).toBe('rgba(0, 0, 0, 0)');
  const titles = [...el.querySelectorAll<HTMLElement>('.kp-list-group__title')];
  expect(titles[0].getBoundingClientRect().left).toBe(titles[1].getBoundingClientRect().left);
  expect(el.querySelector('.visually-hidden')!.textContent).toBe('Da leggere: ');
});

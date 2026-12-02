// Test con stili veri e tastiera reale: misure e colori come nei componenti Figma Stepper e Step, in Light e Dark.
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Stepper, type StepperProps, type StepperStep } from './Stepper';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
const STEPS: StepperStep[] = [
  { title: 'Account', description: 'Dati personali' },
  { title: 'Indirizzo', description: 'Dove spedire' },
  { title: 'Pagamento', description: 'Metodo di pagamento' },
  { title: 'Conferma', description: 'Riepilogo' },
];
async function mount(props: Partial<StepperProps> = {}, width = 720) {
  host = document.createElement('div');
  host.style.width = `${width}px`;
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<Stepper label="Nuova richiesta" steps={STEPS} current={1} {...props} />));
  return host;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  document.documentElement.removeAttribute('data-bs-theme');
});

const css = (el: Element) => getComputedStyle(el);
const steps = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('.kp-stepper__step')];
const ind = (step: HTMLElement) => step.querySelector<HTMLElement>('.kp-stepper__indicator')!;

test('orizzontale: 4 passi da 180 (720), alti 82; cerchio 32 bordo 2; testi 8 px sotto e centrati', async () => {
  const el = await mount();
  const s = steps(el);
  expect(s.map(x => x.getBoundingClientRect().width)).toEqual([180, 180, 180, 180]);
  expect(s[0].getBoundingClientRect().height).toBe(82);
  const circle = ind(s[0]).getBoundingClientRect();
  expect([circle.width, circle.height, css(ind(s[0])).borderTopWidth]).toEqual([32, 32, '2px']);
  const text = s[0].querySelector('.kp-stepper__text')!;
  expect(text.getBoundingClientRect().top - circle.bottom).toBe(8);
  expect(Math.round(circle.left + 16)).toBe(Math.round(s[0].getBoundingClientRect().left + 90)); // cerchio centrato
  const title = css(s[0].querySelector('.kp-stepper__title')!);
  expect([title.fontSize, title.fontWeight, css(text).textAlign]).toEqual(['14px', '500', 'center']);
});

test('stati: completed pieno primary con spunta, current bordo primary e numero primary-text, upcoming grigio', async () => {
  const el = await mount();
  const [done, cur, next] = steps(el);
  expect([css(ind(done)).backgroundColor, css(ind(done)).borderTopColor, ind(done).querySelector('svg') !== null]).toEqual(['rgb(13, 110, 253)', 'rgb(13, 110, 253)', true]);
  expect([css(ind(cur)).backgroundColor, css(ind(cur)).borderTopColor, css(ind(cur)).color, ind(cur).textContent]).toEqual([
    'rgb(255, 255, 255)', 'rgb(13, 110, 253)', 'rgb(10, 88, 202)', '2',
  ]);
  expect([css(ind(next)).borderTopColor, css(ind(next)).color, css(next.querySelector('.kp-stepper__title')!).color]).toEqual([
    'rgb(222, 226, 230)', 'rgba(33, 37, 41, 0.75)', 'rgba(33, 37, 41, 0.75)',
  ]);
});

test('error: sfondo danger-bg-subtle, bordo danger, "!" e titolo danger-text-emphasis; disabled opacità .65', async () => {
  const el = await mount({ steps: [STEPS[0], { ...STEPS[1], error: true }, { ...STEPS[2], disabled: true }, STEPS[3]], current: 2 });
  const [, err, dis] = steps(el);
  expect([css(ind(err)).backgroundColor, css(ind(err)).borderTopColor, ind(err).textContent]).toEqual(['rgb(248, 215, 218)', 'rgb(220, 53, 69)', '!']);
  expect(css(err.querySelector('.kp-stepper__title')!).color).toBe('rgb(176, 42, 55)');
  expect(css(dis.querySelector('.kp-stepper__content')!).opacity).toBe('0.65');
});

test('linee 2 px: primary fino al passo corrente, border-color dopo; niente linea prima del primo e dopo l\'ultimo', async () => {
  const el = await mount();
  const lines = steps(el).map(s => [...s.querySelectorAll<HTMLElement>('.kp-stepper__line')].map(l => (css(l).visibility === 'hidden' ? 'none' : css(l).backgroundColor)));
  const P = 'rgb(13, 110, 253)';
  const G = 'rgb(222, 226, 230)';
  expect(lines).toEqual([['none', P], [P, G], [G, G], [G, 'none']]);
  expect(steps(el)[1].querySelector('.kp-stepper__line')!.getBoundingClientRect().height).toBe(2);
});

test('verticale: cerchio a sinistra, testi a 12 px, linea sotto a 4 px; passo alto 58 (l\'ultimo 42)', async () => {
  const el = await mount({ orientation: 'vertical' }, 280);
  const s = steps(el);
  expect(s.map(x => Math.round(x.getBoundingClientRect().height))).toEqual([58, 58, 58, 42]);
  const circle = ind(s[0]).getBoundingClientRect();
  const text = s[0].querySelector('.kp-stepper__text')!.getBoundingClientRect();
  const line = s[0].querySelector('.kp-stepper__line')!.getBoundingClientRect();
  expect([text.left - circle.right, line.top - circle.bottom, line.width]).toEqual([12, 4, 2]);
  expect(s[3].querySelector('.kp-stepper__line')).toBeNull();
});

test('passi cliccabili: solo quelli fatti; con Tab focus sul primo, anello 2 px attorno al cerchio', async () => {
  const clicks: number[] = [];
  const el = await mount({ current: 2, onStepClick: i => clicks.push(i) });
  expect(el.querySelectorAll('button')).toHaveLength(2);
  await userEvent.tab();
  const first = el.querySelector('button')!;
  expect(document.activeElement).toBe(first);
  const ring = css(ind(steps(el)[0]));
  expect([ring.outlineStyle, ring.outlineWidth, ring.outlineColor, ring.outlineOffset]).toEqual(['solid', '2px', 'rgb(13, 110, 253)', '2px']);
  await userEvent.keyboard('{Enter}');
  expect(clicks).toEqual([0]);
});

test('colori in Dark: passo corrente su body-bg scuro, titolo gray/300', async () => {
  document.documentElement.setAttribute('data-bs-theme', 'dark');
  const el = await mount();
  const cur = steps(el)[1];
  expect([css(ind(cur)).backgroundColor, css(cur.querySelector('.kp-stepper__title')!).color]).toEqual(['rgb(33, 37, 41)', 'rgb(222, 226, 230)']);
});

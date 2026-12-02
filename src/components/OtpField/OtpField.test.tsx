// Test con stili veri e tastiera reale: misure e colori come nel componente Figma OTP Field, in Light e Dark.
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { OtpField, type OtpFieldProps } from './OtpField';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(props: Partial<OtpFieldProps> = {}, width = 400) {
  host = document.createElement('div');
  host.style.width = `${width}px`;
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<OtpField label="Codice di verifica" helpText="Inserisci il codice che hai ricevuto." {...props} />));
  return host;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  document.documentElement.removeAttribute('data-bs-theme');
});

const slots = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('.kp-otp-field__slot')];

test('caselle 48×48 a 8 px, bordo 1 form/border-color, raggio 8; larghezza 221 (4) e 328 (6)', async () => {
  let el = await mount();
  const s = slots(el);
  const [a, b] = s.map(x => x.getBoundingClientRect());
  expect([a.width, a.height]).toEqual([48, 48]);
  expect(b.left - a.right).toBe(8);
  const cs = getComputedStyle(s[0]);
  expect([cs.borderTopWidth, cs.borderTopColor, cs.borderTopLeftRadius, cs.backgroundColor]).toEqual(['1px', 'rgb(128, 135, 142)', '8px', 'rgb(255, 255, 255)']);
  expect(el.querySelector('.kp-otp-field__control')!.getBoundingClientRect().width).toBe(4 * 48 + 3 * 8);
  act(() => root?.unmount());
  host?.remove();
  el = await mount({ length: 6 });
  expect(el.querySelector('.kp-otp-field__control')!.getBoundingClientRect().width).toBe(328);
});

test('alto 100 con l\'aiuto (come in Figma) e 75 senza', async () => {
  let el = await mount();
  expect(el.querySelector('.kp-otp-field')!.getBoundingClientRect().height).toBeCloseTo(100, 0);
  act(() => root?.unmount());
  host?.remove();
  el = await mount({ helpText: undefined });
  expect(el.querySelector('.kp-otp-field')!.getBoundingClientRect().height).toBeCloseTo(75, 0);
});

test('cifre 20 px, interlinea 30, centrate, body-color', async () => {
  const el = await mount({ defaultValue: '4821' });
  const s = getComputedStyle(slots(el)[0]);
  expect([s.fontSize, s.lineHeight, s.color, s.justifyContent]).toEqual(['20px', '30px', 'rgb(33, 37, 41)', 'center']);
  expect(slots(el).map(x => x.textContent)).toEqual(['4', '8', '2', '1']);
});

test('focus con la tastiera: evidenziata la casella da riempire (bordo primary e alone di 3 px)', async () => {
  const el = await mount({ defaultValue: '482' });
  await userEvent.tab();
  expect(document.activeElement).toBe(el.querySelector('input'));
  const s = slots(el).map(x => getComputedStyle(x));
  expect([s[3].borderTopColor, s[3].boxShadow]).toEqual(['rgb(13, 110, 253)', 'rgba(13, 110, 253, 0.25) 0px 0px 0px 3px']);
  expect([s[2].borderTopColor, s[2].boxShadow]).toEqual(['rgb(128, 135, 142)', 'none']);
});

test('tastiera reale: scrive, cancella dall\'ultima cifra, chiama onComplete; con il codice completo resta evidenziata l\'ultima', async () => {
  const codes: string[] = [];
  const el = await mount({ onComplete: c => codes.push(c) });
  await userEvent.click(el.querySelector('input')!);
  await userEvent.keyboard('12');
  await userEvent.keyboard('{Backspace}');
  await userEvent.keyboard('987');
  expect(slots(el).map(x => x.textContent)).toEqual(['1', '9', '8', '7']);
  expect(codes).toEqual(['1987']);
  expect(getComputedStyle(slots(el)[3]).borderTopColor).toBe('rgb(13, 110, 253)');
});

// (l'incolla con user-event è provato nella story TestIncolla; qui il valore arriva tutto insieme come con l'autofill)
test('compilazione automatica o incolla: tiene solo le cifre e si ferma alla lunghezza', async () => {
  const el = await mount({ length: 6 });
  await userEvent.fill(el.querySelector('input')!, 'Codice: 482 193 77');
  expect(el.querySelector('input')!.value).toBe('482193');
  expect(slots(el).map(x => x.textContent).join('')).toBe('482193');
});

test('non valido: bordo form/invalid su tutte le caselle, anche con il focus (più l\'alone)', async () => {
  const el = await mount({ validation: 'invalid', feedback: 'Codice errato.', defaultValue: '48' });
  await userEvent.click(el.querySelector('input')!);
  const s = slots(el).map(x => getComputedStyle(x));
  expect(s.map(x => x.borderTopColor)).toEqual(Array(4).fill('rgb(220, 53, 69)'));
  expect(s[2].boxShadow).toBe('rgba(13, 110, 253, 0.25) 0px 0px 0px 3px');
  expect(getComputedStyle(el.querySelector('.kp-form-field__help')!).color).toBe('rgb(176, 42, 55)');
});

test('disabilitato: sfondo body-secondary-bg, bordo border-color, non si scrive', async () => {
  const el = await mount({ disabled: true });
  const s = getComputedStyle(slots(el)[0]);
  expect([s.backgroundColor, s.borderTopColor]).toEqual(['rgb(233, 236, 239)', 'rgb(222, 226, 230)']);
  expect(el.querySelector('input')!.disabled).toBe(true);
});

test('colori in Dark: sfondo gray/900, cifre gray/300', async () => {
  document.documentElement.setAttribute('data-bs-theme', 'dark');
  const el = await mount({ defaultValue: '4' });
  const s = getComputedStyle(slots(el)[0]);
  expect([s.backgroundColor, s.color]).toEqual(['rgb(33, 37, 41)', 'rgb(222, 226, 230)']);
});

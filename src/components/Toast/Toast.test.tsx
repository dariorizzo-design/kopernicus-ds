// Test con stili veri: misure e colori come nel componente Figma Toast, pila del ToastProvider, durata e annunci.
import { afterEach, expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Toast, type ToastProps } from './Toast';
import { Modal } from '../Modal/Modal';
import { useState } from 'react';
import { ToastProvider } from './ToastProvider';
import { useToast, type ToastApi } from './useToast';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(node: React.ReactNode) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(node));
  return host;
}
afterEach(async () => {
  act(() => root?.unmount());
  host?.remove();
  document.documentElement.removeAttribute('data-bs-theme');
  await page.viewport(1440, 900);
});

const css = (el: Element) => getComputedStyle(el);
const figma = (props: Partial<ToastProps> = {}) => (
  <Toast title="Titolo" time="adesso" message="Questo è un messaggio di notifica." onClose={() => {}} {...props} />
);
const sleep = (ms: number) => act(() => new Promise<void>(r => setTimeout(r, ms)));

/** Monta un ToastProvider e restituisce la funzione toast(). */
async function provider(max?: number) {
  let api!: ToastApi;
  function Grab() {
    api = useToast();
    return null;
  }
  await mount(<ToastProvider max={max}><Grab /></ToastProvider>);
  return (options: Parameters<ToastApi>[0]) => act(async () => { api(options); });
}
const region = () => document.querySelector<HTMLElement>('.kp-toaster')!;
const titles = () => [...region().querySelectorAll('.kp-toast__title')].map(t => t.textContent);

test('come in Figma: 350 × 85, bordo 1, raggio 8, ombra 0 8 16 nero 15%', async () => {
  const el = await mount(figma());
  const t = el.querySelector('.kp-toast')!;
  const r = t.getBoundingClientRect();
  expect([r.width, Math.round(r.height)]).toEqual([350, 85]);
  expect([css(t).borderTopWidth, css(t).borderTopLeftRadius, css(t).boxShadow]).toEqual(['1px', '8px', 'rgba(0, 0, 0, 0.15) 0px 8px 16px 0px']);
});

test('intestazione: padding 8/12, icona 16, titolo 14 medium, ora 14; messaggio padding 12, 14 px', async () => {
  const el = await mount(figma());
  const header = el.querySelector('.kp-toast__header')!;
  expect([css(header).padding, Math.round(header.getBoundingClientRect().height)]).toEqual(['8px 12px', 38]); // 8 + 21 + 8 + linea
  expect(el.querySelector('.kp-toast__icon svg')!.getBoundingClientRect().width).toBe(16);
  const title = css(el.querySelector('.kp-toast__title')!);
  expect([title.fontSize, title.fontWeight, title.lineHeight]).toEqual(['14px', '500', '21px']);
  expect(css(el.querySelector('.kp-toast__time')!).fontSize).toBe('14px');
  const body = el.querySelector('.kp-toast__body')!;
  expect([css(body).padding, css(el.querySelector('.kp-toast__message')!).fontSize]).toEqual(['12px', '14px']);
});

test('X: bottone 24 × 24 con icona 16 a filo del padding, del colore del testo', async () => {
  const el = await mount(figma({ color: 'danger' }));
  const toast = el.querySelector('.kp-toast')!.getBoundingClientRect();
  const button = el.querySelector('.kp-toast__close')!;
  const icon = button.querySelector('svg')!.getBoundingClientRect();
  expect([button.getBoundingClientRect().width, button.getBoundingClientRect().height]).toEqual([24, 24]);
  expect(toast.right - icon.right).toBe(13); // bordo 1 + padding 12
  expect(css(button).color).toBe(css(el.querySelector('.kp-toast__title')!).color);
});

test('colori: sfondo *-bg-subtle, bordo *-border-subtle, testo *-text-emphasis; info grigio', async () => {
  const el = await mount(<>{(['info', 'success', 'warning', 'danger'] as const).map(c => <div key={c}>{figma({ color: c })}</div>)}</>);
  const root = getComputedStyle(document.documentElement);
  const v = (name: string) => root.getPropertyValue(name).trim();
  const [info, success] = [...el.querySelectorAll('.kp-toast')];
  const probe = document.createElement('div');
  document.body.appendChild(probe);
  const resolve = (color: string) => { probe.style.color = color; return css(probe).color; };
  expect(css(success).backgroundColor).toBe(resolve(v('--bs-success-bg-subtle')));
  expect(css(success).borderTopColor).toBe(resolve(v('--bs-success-border-subtle')));
  expect(css(success).color).toBe(resolve(v('--bs-success-text-emphasis')));
  expect(css(info).backgroundColor).toBe('rgb(248, 249, 250)'); // gray/100, come nell'Alert
  probe.remove();
});

test('senza intestazione la X va accanto al messaggio', async () => {
  const el = await mount(figma({ title: undefined }));
  expect(el.querySelector('.kp-toast__header')).toBeNull();
  expect(el.querySelector('.kp-toast__body .kp-toast__close')).not.toBeNull();
});

test('provider: pila in alto a destra a 16 px, il più recente in cima, 8 px tra i toast, massimo 3', async () => {
  const toast = await provider();
  for (const title of ['Uno', 'Due', 'Tre', 'Quattro']) await toast({ title, color: 'danger' });
  expect(titles()).toEqual(['Quattro', 'Tre', 'Due']);
  await sleep(200); // fine dell'animazione di comparsa
  const [a, b] = [...region().querySelectorAll('.kp-toast')].map(t => t.getBoundingClientRect());
  expect([a.top, window.innerWidth - a.right, b.top - a.bottom]).toEqual([16, 16, 8]);
});

test('provider: info si chiude da solo dopo la durata; il tempo si ferma con il focus sopra (o il mouse)', async () => {
  const toast = await provider();
  await toast({ title: 'Breve', duration: 300 });
  await sleep(450);
  expect(titles()).toEqual([]);
  await toast({ title: 'In pausa', duration: 300 });
  const close = region().querySelector<HTMLButtonElement>('.kp-toast__close')!;
  await act(async () => close.focus()); // subito, prima che scada
  await sleep(450);
  expect(titles()).toEqual(['In pausa']);
  await act(async () => close.blur());
  await sleep(450);
  expect(titles()).toEqual([]);
  expect(region().matches(':popover-open')).toBe(false); // senza toast la pila si chiude
});

test('provider: danger resta finché non si chiude con la X', async () => {
  const toast = await provider();
  await toast({ title: 'Errore', color: 'danger' });
  await sleep(300);
  expect(titles()).toEqual(['Errore']);
  await userEvent.click(region().querySelector('.kp-toast__close')!);
  expect(titles()).toEqual([]);
});

test('provider: annunci agli screen reader (status per success, alert per danger) senza spostare il focus', async () => {
  const toast = await provider();
  const before = document.activeElement;
  await toast({ title: 'Salvato', message: 'Fatto.', color: 'success' });
  await toast({ title: 'Errore', message: 'Riprova.', color: 'danger' });
  const live = (role: string) => document.querySelector(`.visually-hidden[role="${role}"]`)!.textContent;
  expect([live('status'), live('alert')]).toEqual(['Salvato. Fatto.', 'Errore. Riprova.']);
  expect(region().querySelector('[role="status"], [role="alert"]')).toBeNull(); // i toast non si annunciano due volte
  expect(document.activeElement).toBe(before);
});

test('provider con una Modal aperta: i toast vanno dentro la Modal, sopra, con la X cliccabile; chiusa la Modal tornano nella pagina', async () => {
  const toast = await provider();
  const dialog = document.createElement('dialog');
  dialog.textContent = 'Modal';
  document.body.appendChild(dialog);
  dialog.showModal();
  await toast({ title: 'Sopra la modal', color: 'danger' });
  await sleep(200);
  expect(dialog.contains(region())).toBe(true);
  expect(region().matches(':popover-open')).toBe(true);
  const x = region().querySelector('.kp-toast__close')!;
  const r = x.getBoundingClientRect();
  expect(x.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))).toBe(true);
  await act(async () => dialog.close());
  await expect.poll(() => dialog.contains(region())).toBe(false); // l'evento close arriva dopo
  expect(titles()).toEqual(['Sopra la modal']);
  dialog.remove();
});

test('toast() chiamato mentre la Modal si smonta (stesso act): nessun errore, il toast compare nella pagina', async () => {
  let api!: ToastApi;
  let closeModal!: () => void;
  function App() {
    api = useToast();
    const [open, setOpen] = useState(true);
    closeModal = () => setOpen(false);
    return open ? <Modal title="Giustifica" open onClose={() => {}}>Corpo</Modal> : null;
  }
  await mount(<ToastProvider><App /></ToastProvider>);
  expect(document.querySelector('dialog:modal')).not.toBeNull();
  const errors: unknown[] = [];
  const onError = (e: ErrorEvent) => { errors.push(e.error); e.preventDefault(); };
  window.addEventListener('error', onError);
  try {
    await act(async () => {
      closeModal();
      api({ title: 'Salvato', color: 'success' });
    });
    await sleep(100);
  } finally {
    window.removeEventListener('error', onError);
  }
  expect(errors).toEqual([]);
  expect(titles()).toEqual(['Salvato']);
  expect(region().isConnected).toBe(true);
  expect(region().parentElement).toBe(document.body);
  expect(region().matches(':popover-open')).toBe(true);
});

test('provider su mobile (375): toast larghi quanto lo schermo meno 16 px per lato', async () => {
  await page.viewport(375, 812);
  const toast = await provider();
  await toast({ title: 'Mobile', color: 'danger' });
  const r = region().querySelector('.kp-toast')!.getBoundingClientRect();
  expect([r.left, r.width]).toEqual([16, 343]);
});

test('colori in Dark: success su sfondo scuro, testo chiaro', async () => {
  document.documentElement.setAttribute('data-bs-theme', 'dark');
  const el = await mount(figma({ color: 'success' }));
  const s = css(el.querySelector('.kp-toast')!);
  expect([s.backgroundColor, s.color]).toEqual(['rgb(5, 27, 17)', 'rgb(117, 183, 152)']);
});

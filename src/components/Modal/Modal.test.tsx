// Test con stili veri: misure e colori come nei componenti Figma Modal, Modal Header, Modal Footer e Modal Backdrop.
import { afterEach, beforeEach, expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Modal, type ModalProps } from './Modal';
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
beforeEach(async () => {
  await page.viewport(1440, 900); // come il frame Modal Backdrop di Figma
});
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  document.documentElement.removeAttribute('data-bs-theme');
});

const modal = (props: Partial<ModalProps> = {}) => (
  <Modal title="Modal title" open onClose={() => {}} {...props}>
    Modal body text goes here.
  </Modal>
);

test('larghezze Figma: sm 320, md 500, lg 800, xl 1140', async () => {
  for (const [size, width] of [['sm', 320], ['md', 500], ['lg', 800], ['xl', 1140]] as const) {
    const el = await mount(modal({ size }));
    expect(el.querySelector('.kp-modal')!.getBoundingClientRect().width).toBe(width);
    act(() => root!.unmount());
    host!.remove();
  }
  root = undefined;
});

test('misure come in Figma (md default): alto 186, header 57, body 56, footer 71; padding 16, raggio 8, bordo 1, ombra', async () => {
  const el = await mount(modal());
  const dialog = el.querySelector<HTMLElement>('.kp-modal')!;
  const height = (sel: string) => dialog.querySelector(sel)!.getBoundingClientRect().height;
  expect(dialog.getBoundingClientRect().height).toBe(186);
  expect([height('.kp-modal__header'), height('.kp-modal__body'), height('.kp-modal__footer')]).toEqual([57, 56, 71]);
  const s = getComputedStyle(dialog);
  expect([s.borderTopLeftRadius, s.borderTopWidth, s.boxShadow]).toEqual(['8px', '1px', 'rgba(0, 0, 0, 0.15) 0px 8px 16px 0px']);
  for (const part of ['header', 'body', 'footer']) expect(getComputedStyle(dialog.querySelector(`.kp-modal__${part}`)!).padding).toBe('16px');
  const title = getComputedStyle(dialog.querySelector('.kp-modal__title')!);
  expect([title.fontSize, title.fontWeight, title.lineHeight]).toEqual(['20px', '500', '24px']);
  const close = dialog.querySelector<HTMLElement>('.kp-modal__close')!;
  // La X è un Icon Button del DS (text, secondary, sm): 31 × 31, e l'intestazione resta alta 57
  expect([close.getBoundingClientRect().width, close.getBoundingClientRect().height]).toEqual([31, 31]);
  expect(close.className).toContain('kp-btn-icon');
});

test('centrato nella pagina, sopra lo sfondo nero al 50%', async () => {
  const el = await mount(modal());
  const r = el.querySelector('.kp-modal')!.getBoundingClientRect();
  expect(Math.round(r.left + r.width / 2)).toBe(720);
  expect(Math.round(r.top + r.height / 2)).toBe(450);
  const backdrop = getComputedStyle(el.querySelector('.kp-modal')!, '::backdrop');
  expect([backdrop.backgroundColor, backdrop.opacity]).toEqual(['rgb(0, 0, 0)', '0.5']);
});

test('footer: Annulla outline secondary e conferma primary a destra, 8 px tra i due; delete ha Elimina rosso', async () => {
  const el = await mount(<>{modal()}{modal({ type: 'delete', title: 'Elimina elemento' })}</>);
  const [def, del] = [...el.querySelectorAll('.kp-modal__footer')];
  const [cancel, confirm] = [...def.querySelectorAll('button')];
  expect([cancel.textContent, confirm.textContent]).toEqual(['Annulla', 'Salva']);
  expect(cancel.className).toContain('kp-btn-subtle-secondary');
  expect(confirm.className).toContain('kp-btn-solid-primary');
  expect(confirm.getBoundingClientRect().left - cancel.getBoundingClientRect().right).toBe(8);
  expect(def.getBoundingClientRect().right - confirm.getBoundingClientRect().right).toBe(16); // padding del piede
  const deleteBtn = del.querySelectorAll('button')[1];
  expect([deleteBtn.textContent, deleteBtn.className.includes('kp-btn-solid-danger')]).toEqual(['Elimina', true]);
});

test('focus sul pannello all\'apertura; con Tab la X ha l\'anello pieno da 2px staccato di 2px; la pagina sotto non scorre', async () => {
  const el = await mount(modal());
  expect(getComputedStyle(document.documentElement).overflow).toBe('hidden');
  const dialog = el.querySelector<HTMLElement>('.kp-modal')!;
  expect(document.activeElement).toBe(dialog);
  expect(getComputedStyle(dialog).outlineStyle).toBe('none');
  const close = el.querySelector<HTMLElement>('.kp-modal__close')!;
  await userEvent.keyboard('{Tab}');
  expect(document.activeElement).toBe(close);
  const s = getComputedStyle(close);
  expect([s.outlineStyle, s.outlineWidth, s.outlineOffset, s.opacity]).toEqual(['solid', '2px', '2px', '1']);
});

test('Tab e Maiusc+Tab con la tastiera vera girano solo dentro il Modal', async () => {
  const el = await mount(<><button type="button">Fuori</button>{modal()}</>);
  const inside = el.querySelector('.kp-modal')!;
  const names: string[] = [];
  for (let i = 0; i < 4; i++) {
    await userEvent.keyboard('{Tab}');
    expect(inside.contains(document.activeElement)).toBe(true);
    names.push(document.activeElement!.getAttribute('aria-label') ?? document.activeElement!.textContent!);
  }
  expect(names).toEqual(['Chiudi', 'Annulla', 'Salva', 'Chiudi']);
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
  expect(document.activeElement!.textContent).toBe('Salva');
});

test('Esc con la tastiera vera chiede la chiusura; chiuso il Modal, il focus torna al bottone che lo ha aperto', async () => {
  function Page() {
    const [open, setOpen] = React.useState(false);
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>Apri</button>
        <Modal title="Modal title" open={open} onClose={() => setOpen(false)}>Value 1</Modal>
      </>
    );
  }
  const el = await mount(<Page />);
  const trigger = el.querySelector('button')!;
  await userEvent.click(trigger);
  const dialog = el.querySelector<HTMLDialogElement>('.kp-modal')!;
  expect(dialog.open).toBe(true);
  await userEvent.keyboard('{Escape}');
  expect(dialog.open).toBe(false);
  expect(document.activeElement).toBe(trigger);
});

test('mobile (375): il Modal prende la larghezza dello schermo meno 8 px per lato', async () => {
  await page.viewport(375, 812);
  const el = await mount(modal({ size: 'lg' }));
  const r = el.querySelector('.kp-modal')!.getBoundingClientRect();
  expect([r.left, r.width]).toEqual([8, 359]);
});

test('contenuto lungo: scorre solo il corpo, intestazione e piede restano visibili', async () => {
  await page.viewport(1440, 600);
  const el = await mount(
    <Modal title="Modal title" open onClose={() => {}}>
      {'Testo lungo. '.repeat(400)}
    </Modal>,
  );
  const dialog = el.querySelector('.kp-modal')!.getBoundingClientRect();
  expect(dialog.height).toBe(600 - 16);
  const body = el.querySelector<HTMLElement>('.kp-modal__body')!;
  expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
  expect(el.querySelector('.kp-modal__footer')!.getBoundingClientRect().bottom).toBeLessThanOrEqual(dialog.bottom);
});

test('colori in Dark: sfondo gray/900, testo gray/300, bordo traslucido chiaro', async () => {
  document.documentElement.setAttribute('data-bs-theme', 'dark');
  const el = await mount(modal());
  const s = getComputedStyle(el.querySelector('.kp-modal')!);
  expect([s.backgroundColor, s.color, s.borderTopColor]).toEqual(['rgb(33, 37, 41)', 'rgb(222, 226, 230)', 'rgba(255, 255, 255, 0.15)']);
});

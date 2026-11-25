// Test con stili veri: regola della griglia dei form (16 px tra i campi, al massimo 2 colonne, una colonna se lo spazio non basta).
import { afterEach, expect, test } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { InputText } from '../InputText/InputText';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(node: React.ReactNode, width: number) {
  host = document.createElement('div');
  host.style.width = `${width}px`;
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(node));
  return [...host.querySelectorAll<HTMLElement>('.kp-input-text')].map(n => n.getBoundingClientRect());
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
});

test('una colonna: campi larghi quanto la griglia, 16 px tra uno e l\'altro, senza riga d\'aiuto vuota', async () => {
  const [a, b] = await mount(
    <div className="kp-form-grid">
      <InputText label="Nome" />
      <InputText label="Email" />
    </div>,
    400,
  );
  expect(a.width).toBe(400);
  expect(b.top - a.bottom).toBe(16);
  expect(a.height).toBeCloseTo(65, 0); // label 23 + 4 + campo 38
  expect(host!.querySelector('.kp-form-field__help')).toBeNull();
});

test('due colonne a 542 px (contenuto della Card): colonne da 263, 16 px tra colonne e righe; il campo __full prende tutta la riga', async () => {
  const [nome, cognome, cap, email] = await mount(
    <div className="kp-form-grid kp-form-grid-2">
      <InputText label="Nome" />
      <InputText label="Cognome" />
      <InputText label="CAP" />
      <InputText label="Email" className="kp-form-grid__full" />
    </div>,
    542,
  );
  expect([nome.width, cognome.width]).toEqual([263, 263]);
  expect(cognome.left - nome.right).toBe(16);
  expect(cap.top - nome.bottom).toBe(16);
  expect(email.width).toBe(542);
});

test('due colonne con poco spazio (343 px): si torna a una colonna', async () => {
  const [nome, cognome] = await mount(
    <div className="kp-form-grid kp-form-grid-2">
      <InputText label="Nome" />
      <InputText label="Cognome" />
    </div>,
    343,
  );
  expect(nome.width).toBe(343);
  expect(cognome.top - nome.bottom).toBe(16);
});

test('mai più di due colonne, anche con molto spazio', async () => {
  const rects = await mount(
    <div className="kp-form-grid kp-form-grid-2">
      <InputText label="A" />
      <InputText label="B" />
      <InputText label="C" />
    </div>,
    1200,
  );
  expect(rects[2].left).toBe(rects[0].left);
});

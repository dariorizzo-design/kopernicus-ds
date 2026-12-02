// Test con stili veri e tastiera reale: misure e colori come nel componente Figma File Upload, in Light e Dark.
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { FileUpload, type FileUploadProps } from './FileUpload';
import { formatFileSize } from './formatFileSize';
import '../../styles';

let root: Root | undefined;
let host: HTMLElement | undefined;
async function mount(props: Partial<FileUploadProps> = {}, width = 400) {
  host = document.createElement('div');
  host.style.width = `${width}px`;
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<FileUpload label="Allegato" helpText="PDF, DOC o JPG fino a 10 MB" {...props} />));
  return host;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  document.documentElement.removeAttribute('data-bs-theme');
});

const pdf = (kb = 240) => new File([new Uint8Array(kb * 1024)], 'contratto-firmato.pdf', { type: 'application/pdf' });
const css = (el: Element) => getComputedStyle(el);

test('dimensione in italiano', () => {
  expect([formatFileSize(820), formatFileSize(240 * 1024), formatFileSize(1.25 * 1024 * 1024)]).toEqual(['820 B', '240 KB', '1,3 MB']);
});

test('input: alto 38, bottone secondary subtle a sinistra, campo con "Nessun file selezionato" grigio; alto 90 con l\'aiuto', async () => {
  const el = await mount();
  const button = el.querySelector('.kp-file-upload__button')!;
  const control = el.querySelector('.kp-field__control')!;
  expect([button.getBoundingClientRect().height, control.getBoundingClientRect().height]).toEqual([38, 38]);
  expect([css(button).backgroundColor, css(button).borderTopColor]).toEqual(['rgb(248, 249, 250)', 'rgb(233, 236, 239)']); // secondary-bg-subtle (gray/100), secondary-border-subtle (gray/200)
  expect(control.getBoundingClientRect().left - button.getBoundingClientRect().right).toBe(-1); // bordo in comune
  expect([css(control).borderTopLeftRadius, css(control).borderTopRightRadius]).toEqual(['0px', '8px']);
  expect(css(el.querySelector('.kp-file-upload__placeholder')!).color).toBe('rgba(33, 37, 41, 0.75)');
  expect(el.querySelector('.kp-file-upload')!.getBoundingClientRect().height).toBeCloseTo(90, 0);
  expect(el.querySelector('.kp-file-upload__control')!.getBoundingClientRect().width).toBe(400);
});

test('input: con Tab il focus va al campo file e il campo prende bordo primary e alone di 3 px', async () => {
  const el = await mount();
  await userEvent.tab();
  expect(document.activeElement).toBe(el.querySelector('input[type="file"]'));
  const control = css(el.querySelector('.kp-field__control')!);
  // .form-control ha una transizione di 150 ms sul bordo e sull'alone
  await expect.poll(() => [control.borderTopColor, control.boxShadow]).toEqual(['rgb(13, 110, 253)', 'rgba(13, 110, 253, 0.25) 0px 0px 0px 3px']);
});

test('input con file (uploaded): "Cambia file", nome in body-color, bordo e spunta form/valid', async () => {
  const el = await mount({ defaultValue: pdf() });
  expect(el.querySelector('.kp-file-upload__button')!.textContent).toBe('Cambia file');
  const value = el.querySelector('.kp-file-upload__value')!;
  expect([value.textContent, css(value).color]).toEqual(['contratto-firmato.pdf', 'rgb(33, 37, 41)']);
  expect(css(el.querySelector('.kp-field__control')!).borderTopColor).toBe('rgb(25, 135, 84)');
  expect(el.querySelector('.kp-field__validation')).not.toBeNull();
  expect(el.querySelector<HTMLInputElement>('input[type="file"]')!.files?.[0]?.name).toBe('contratto-firmato.pdf');
});

test('input non valido: bordo form/invalid e il messaggio al posto dell\'aiuto', async () => {
  const el = await mount({ validation: 'invalid', feedback: 'Il file non è nel formato corretto.' });
  expect(css(el.querySelector('.kp-field__control')!).borderTopColor).toBe('rgb(220, 53, 69)');
  expect(el.querySelector('.kp-form-field__help')!.textContent).toBe('Il file non è nel formato corretto.');
});

test('dropzone: alta 150, bordo tratteggiato form/border-color, sfondo body-tertiary-bg, padding 24/16, icona 32', async () => {
  const el = await mount({ type: 'dropzone' });
  const zone = el.querySelector('.kp-file-upload__dropzone')!;
  const s = css(zone);
  expect(zone.getBoundingClientRect().height).toBe(150);
  expect([s.borderTopStyle, s.borderTopColor, s.backgroundColor, s.padding, s.borderTopLeftRadius]).toEqual([
    'dashed', 'rgb(128, 135, 142)', 'rgb(248, 249, 250)', '24px 16px', '8px',
  ]);
  const icon = zone.querySelector('.kp-file-upload__icon')!;
  expect([icon.getBoundingClientRect().width, css(icon).color]).toEqual([32, 'rgba(33, 37, 41, 0.75)']);
  expect(css(zone.querySelector('.kp-file-upload__link')!).color).toBe('rgb(10, 88, 202)'); // primary-text, contrasto 4.5:1
  expect(css(zone.querySelector('.kp-file-upload__hint')!).fontSize).toBe('14px');
  expect(el.querySelector('.kp-form-field__help')).toBeNull(); // l'aiuto è dentro il riquadro: sotto niente riga vuota
});

test('dropzone con un file trascinato sopra (active): sfondo primary-bg-subtle, bordo e icona primary', async () => {
  const el = await mount({ type: 'dropzone' });
  const zone = el.querySelector('.kp-file-upload__dropzone')!;
  await act(async () => { zone.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: new DataTransfer() })); });
  const s = css(zone);
  expect([s.backgroundColor, s.borderTopColor, css(zone.querySelector('.kp-file-upload__icon')!).color]).toEqual([
    'rgb(207, 226, 255)', 'rgb(13, 110, 253)', 'rgb(13, 110, 253)',
  ]);
});

test('dropzone con file: nome, dimensione small grigia e × (Icon Button 31 px); la × toglie il file', async () => {
  const changes: (File | null)[] = [];
  const el = await mount({ type: 'dropzone', defaultValue: pdf(), onChange: f => changes.push(f) });
  const zone = el.querySelector('.kp-file-upload__dropzone')!;
  expect(css(zone).borderTopColor).toBe('rgb(25, 135, 84)');
  expect(css(zone.querySelector('.kp-file-upload__icon')!).color).toBe('rgb(25, 135, 84)');
  const size = zone.querySelector('.kp-file-upload__size')!;
  expect([size.textContent, css(size).fontSize, css(size).color]).toEqual(['240 KB', '14px', 'rgba(33, 37, 41, 0.75)']);
  const remove = zone.querySelector<HTMLButtonElement>('.kp-file-upload__remove')!;
  expect(remove.getBoundingClientRect().width).toBe(31);
  await userEvent.click(remove); // cliccabile sopra il campo trasparente
  expect(changes).toEqual([null]);
  expect(zone.querySelector('.kp-file-upload__name')).toBeNull();
  expect(document.activeElement).toBe(el.querySelector('input[type="file"]'));
});

test('dropzone disabilitata: opacità .65 e bordo border-color; un file trascinato non si prende', async () => {
  const changes: (File | null)[] = [];
  const el = await mount({ type: 'dropzone', disabled: true, onChange: f => changes.push(f) });
  const zone = el.querySelector('.kp-file-upload__dropzone')!;
  expect([css(zone).opacity, css(zone).borderTopColor]).toEqual(['0.65', 'rgb(222, 226, 230)']);
  const dataTransfer = new DataTransfer();
  dataTransfer.items.add(pdf(1));
  await act(async () => { zone.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer })); });
  expect(changes).toEqual([]);
});

test('colori in Dark: dropzone su body-tertiary-bg scuro, testo gray/300', async () => {
  document.documentElement.setAttribute('data-bs-theme', 'dark');
  const el = await mount({ type: 'dropzone' });
  const zone = el.querySelector('.kp-file-upload__dropzone')!;
  expect([css(zone).backgroundColor, css(zone.querySelector('.kp-file-upload__prompt')!).color]).toEqual(['rgb(43, 48, 53)', 'rgb(222, 226, 230)']);
});

// Aiuto per le story (non fa parte della libreria).
//
// L'anteprima di Storybook (iframe.html) ha <base target="_parent">: un link vero aprirebbe la sua pagina
// al posto di tutta l'interfaccia di Storybook. Negli esempi i link restano link (href, Tab, screen reader),
// ma il click non naviga: compare nel pannello Actions.
import type { MouseEvent } from 'react';
import { action } from 'storybook/actions';

/** `href` e `onClick` di un link d'esempio che non lascia la pagina di Storybook. */
export function demoLink(name: string) {
  return {
    href: '#',
    onClick: (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
      action(`click link: ${name}`)();
    },
  };
}

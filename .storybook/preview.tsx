import type { Preview } from '@storybook/react-vite';
import { withThemeByDataAttribute } from '@storybook/addon-themes';
import { Controls, Description, Markdown, Primary, Stories, Subtitle, Title, useOf } from '@storybook/addon-docs/blocks';
import '../src/styles';

/** Sezione "Per gli sviluppatori" in fondo alla Docs, dal parametro `devDocs` del componente. */
function DevDocs() {
  const resolved = useOf('meta');
  const text = resolved.type === 'meta' ? (resolved.preparedMeta.parameters.devDocs as string | undefined) : undefined;
  return text ? <Markdown>{text}</Markdown> : null;
}

const preview: Preview = {
  parameters: {
    options: {
      // Sidebar in cartelle: prima le linee guida e la base, poi i componenti per famiglia; dentro ogni cartella, ordine alfabetico
      storySort: {
        method: 'alphabetical',
        order: ['Fondamenti', 'Componenti', ['Form', ['Linee guida', 'Base'], 'Azioni', 'Navigazione', 'Feedback', 'Dati e contenuti', 'Calendario']],
      },
    },
    controls: {
      matchers: {
        date: /Date$/i,
      },
    },
    // Lo sfondo lo dà il tema (body-bg), non lo Storybook
    backgrounds: { disable: true },
    // Componente al centro dell'area di anteprima
    layout: 'centered',
    a11y: {
      // I test falliscono se axe trova violazioni (contrasto, nomi accessibili, ...)
      test: 'error',
    },
    docs: {
      // Pagina Docs standard, più la sezione "Per gli sviluppatori" in fondo
      page: () => (
        <>
          <Title />
          <Subtitle />
          <Description />
          <Primary />
          <Controls />
          <Stories />
          <DevDocs />
        </>
      ),
    },
  },
  decorators: [
    // Light/Dark del DS: imposta data-bs-theme sull'elemento <html>, come nella piattaforma
    withThemeByDataAttribute({
      themes: { Light: 'light', Dark: 'dark' },
      defaultTheme: 'Light',
      attributeName: 'data-bs-theme',
    }),
  ],
  tags: ['autodocs'],
};

export default preview;

// Aiuti per le story (non fanno parte della libreria).
//
// Regola del DS: nel pannello Controls ci sono solo le proprietà di Figma.
// Le proprietà che servono solo a chi scrive il codice (eventi, name, id, attributi ARIA...) si tolgono
// dal pannello con `hideFromControls` e si documentano nella sezione "Per gli sviluppatori" della pagina Docs
// con il parametro `devDocs` (la sezione la aggiunge la pagina Docs definita in .storybook/preview.tsx).

/** Toglie le proprietà indicate dal pannello Controls e dalla tabella della Docs. */
export function hideFromControls<const K extends string>(...names: K[]) {
  return Object.fromEntries(names.map(name => [name, { table: { disable: true } }])) as Record<K, { table: { disable: true } }>;
}

/** Testo Markdown della sezione "Per gli sviluppatori": tabella delle proprietà da codice ed esempio d'uso. */
export function devDocs(rows: [prop: string, description: string][], example: string) {
  const table = rows.map(([prop, description]) => `| \`${prop}\` | ${description} |`).join('\n');
  return `## Per gli sviluppatori\n\nProprietà che non sono in Figma e servono a chi usa il componente nel codice.\n\n| Proprietà | A cosa serve |\n|---|---|\n${table}\n\n\`\`\`tsx\n${example}\n\`\`\`\n`;
}

import type { ReactNode } from 'react';

/** Titolo e descrizione di una pagina, con spazio per un'azione a destra. */
export function PageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <header className="page-header">
      <div>
        <h1 className="page-header__title">{title}</h1>
        {description && <p className="page-header__desc">{description}</p>}
      </div>
      {action}
    </header>
  );
}

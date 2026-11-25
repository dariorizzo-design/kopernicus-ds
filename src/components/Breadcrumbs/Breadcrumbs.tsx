import { useState, type ComponentPropsWithRef, type MouseEventHandler } from 'react';
import './Breadcrumbs.scss';

export interface BreadcrumbItem {
  /** Testo della voce (Figma: Breadcrumb Item → Text). */
  label: string;
  /** Indirizzo della pagina. L'ultima voce è la pagina corrente e non è un link. */
  href?: string;
  /** Click sulla voce (es. per la navigazione del router). */
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

// Le prop Figma sono dichiarate per prime, nell'ordine del pannello Figma.
export interface BreadcrumbsProps extends Omit<ComponentPropsWithRef<'nav'>, 'children'> {
  /** Voci del percorso, dalla prima alla pagina corrente (l'ultima). */
  items: BreadcrumbItem[];
  /**
   * Percorso compresso (Figma: Collapsed): si vedono la prima voce, "…" e la pagina corrente.
   * "…" è un bottone che mostra tutto il percorso.
   */
  collapsed?: boolean;
  /** Nome del percorso per gli screen reader (predefinito "Percorso"). */
  label?: string;
}

/**
 * Breadcrumbs del DS (Figma: Breadcrumbs): `.breadcrumb` di Bootstrap 5.3 con le misure e i colori di Figma.
 * Le voci sono link; l'ultima è la pagina corrente (`aria-current="page"`). Separatore "/".
 */
export function Breadcrumbs({ items, collapsed = false, label = 'Percorso', className, ...rest }: BreadcrumbsProps) {
  const [expanded, setExpanded] = useState(false);
  const collapse = collapsed && !expanded && items.length > 2;
  const last = items.length - 1;

  const link = (item: BreadcrumbItem, index: number) => (
    <li key={index} className={['breadcrumb-item', index === last && 'active'].filter(Boolean).join(' ')} aria-current={index === last ? 'page' : undefined}>
      {index === last ? (
        item.label
      ) : (
        <a className="kp-breadcrumbs__link" href={item.href} onClick={item.onClick}>
          {item.label}
        </a>
      )}
    </li>
  );

  return (
    <nav aria-label={label} className={['kp-breadcrumbs', className].filter(Boolean).join(' ')} {...rest}>
      <ol className="breadcrumb">
        {collapse ? (
          <>
            {link(items[0], 0)}
            <li className="breadcrumb-item">
              <button
                type="button"
                className="kp-breadcrumbs__link kp-breadcrumbs__ellipsis"
                aria-label={`Mostra tutto il percorso (${items.length - 2} voci nascoste)`}
                onClick={() => setExpanded(true)}
              >
                …
              </button>
            </li>
            {link(items[last], last)}
          </>
        ) : (
          items.map(link)
        )}
      </ol>
    </nav>
  );
}

import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import './Card.scss';

export type CardTitleTag = 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
export type CardTone = 'neutral' | 'primary';
export type CardActionsAlign = 'end' | 'start';

// Le prop Figma sono dichiarate per prime, nell'ordine del pannello Figma.
export interface CardProps extends Omit<ComponentPropsWithRef<'div'>, 'title' | 'children'> {
  /** Titolo nell'intestazione (Figma: Card Header › Title). Senza titolo né icona l'intestazione non si mostra (Show Header). */
  title?: ReactNode;
  /** Icona Lucide prima del titolo, 16 px nel colore del testo (Figma: Card Header › Show Icon + Icon). */
  icon?: LucideIcon;
  /** Elemento a destra del titolo, es. un Badge o una data. Senza titolo né icona non si mostra. */
  headerAction?: ReactNode;
  /** Sottotitolo sopra il testo (Figma: Show Subtitle + Subtitle). */
  subtitle?: ReactNode;
  /** Testo del contenuto (Figma: Show Text + Text). */
  text?: ReactNode;
  /** Altro contenuto sotto il testo, a 24 px (Figma: Show Form, es. un form con Input Text). */
  children?: ReactNode;
  /** Testo informativo a sinistra nel piede (Figma: Card Footer › Show Info text + Info text). */
  infoText?: ReactNode;
  /** Bottoni a destra nel piede: Icon Button e fino a 3 Button (Figma: Card Footer › Show Icon button, Show Button 1-3). */
  actions?: ReactNode;
  /** Colore della card: `neutral` (sfondo bianco) o `primary` (azzurro tenue, testi primary-text-emphasis), per mettere una card in evidenza. */
  tone?: CardTone;
  /** Dove stanno i bottoni nel piede: a destra (`end`, predefinito, come nella Modal) o a sinistra (`start`, prima del testo informativo). */
  actionsAlign?: CardActionsAlign;
  /** Tag del titolo, secondo la gerarchia della pagina (predefinito h3). L'aspetto non cambia (16 px medium). */
  titleAs?: CardTitleTag;
}

/**
 * Card del DS (Figma: Card, con Card Header e Card Footer): `.card` di Bootstrap 5.3 con intestazione (icona + titolo),
 * contenuto (sottotitolo, testo, altro contenuto) e piede (testo informativo + bottoni). Ogni parte si mostra solo se ha
 * qualcosa da mostrare. Larga quanto il suo contenitore. Con `tone="primary"` è azzurra, per metterla in evidenza.
 */
export function Card({ title, icon: Icon, headerAction, subtitle, text, children, infoText, actions, titleAs: Title = 'h3', tone = 'neutral', actionsAlign = 'end', className, ...rest }: CardProps) {
  const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';
  const showHeader = has(title) || Icon !== undefined;
  const showTextGroup = has(subtitle) || has(text);
  const showBody = showTextGroup || has(children);
  const showFooter = has(infoText) || has(actions);

  return (
    <div className={['card', 'kp-card', tone !== 'neutral' && `kp-card-${tone}`, className].filter(Boolean).join(' ')} {...rest}>
      {showHeader && (
        <div className="kp-card__header">
          {Icon && (
            <span className="kp-card__icon">
              <Icon size={16} aria-hidden="true" />
            </span>
          )}
          {has(title) && <Title className="kp-card__title">{title}</Title>}
          {has(headerAction) && <div className="kp-card__header-action">{headerAction}</div>}
        </div>
      )}
      {showBody && (
        <div className="kp-card__body">
          {showTextGroup && (
            <div className="kp-card__text-group">
              {has(subtitle) && <p className="kp-card__subtitle">{subtitle}</p>}
              {has(text) && <p className="kp-card__text">{text}</p>}
            </div>
          )}
          {children}
        </div>
      )}
      {showFooter && (
        <div className={['kp-card__footer', actionsAlign === 'start' && 'kp-card__footer-start'].filter(Boolean).join(' ')}>
          {has(infoText) && <p className="kp-card__info">{infoText}</p>}
          {has(actions) && <div className="kp-card__actions">{actions}</div>}
        </div>
      )}
    </div>
  );
}

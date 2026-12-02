import { useRef, useState, type InputHTMLAttributes, type KeyboardEvent, type Ref } from 'react';
import { Search, X } from 'lucide-react';
import './SearchBar.scss';

export type SearchBarSize = 'sm' | 'md' | 'lg';

/** Dimensione delle icone per ogni taglia (come per l'Input Field). */
const ICON_SIZE: Record<SearchBarSize, number> = { sm: 14, md: 16, lg: 20 };

export interface SearchBarProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'value' | 'defaultValue' | 'onChange' | 'children'> {
  /** Taglia (stesse altezze di Input Field e Button: 31, 38, 48 px). */
  size?: SearchBarSize;
  /** Testo mostrato quando il campo è vuoto. Predefinito "Cerca…". */
  placeholder?: string;
  /** Valore (controllato) oppure `defaultValue` per quello iniziale. */
  value?: string;
  defaultValue?: string;
  /** Chiamata a ogni modifica del testo, anche quando si svuota con la crocetta o con Esc. */
  onValueChange?: (value: string) => void;
  /** Chiamata con Invio (o col tasto "Cerca" della tastiera del telefono). */
  onSearch?: (value: string) => void;
  /** Campo disabilitato. */
  disabled?: boolean;
  /** Nome della ricerca per gli screen reader (predefinito "Cerca"): descrive anche la zona `role="search"`. */
  label?: string;
  /** Nome della crocetta che svuota il campo (predefinito "Svuota la ricerca"). */
  clearLabel?: string;
  ref?: Ref<HTMLInputElement>;
}

/**
 * Campo di ricerca (Search Bar): input a pillola con la lente a sinistra e la crocetta a destra per svuotarlo,
 * quando c'è del testo. Invio cerca, Esc svuota. La zona è `role="search"`.
 * Non è nel Figma: proposta del DS, costruita con le stesse misure di Input Field e Button.
 */
export function SearchBar({
  size = 'md',
  placeholder = 'Cerca…',
  value: valueProp,
  defaultValue = '',
  onValueChange,
  onSearch,
  disabled,
  label = 'Cerca',
  clearLabel = 'Svuota la ricerca',
  className,
  ref,
  onKeyDown,
  ...rest
}: SearchBarProps) {
  const [inner, setInner] = useState(defaultValue);
  const value = valueProp ?? inner;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const setValue = (v: string) => {
    if (valueProp === undefined) setInner(v);
    onValueChange?.(v);
  };
  const clear = () => {
    setValue('');
    inputRef.current?.focus();
  };
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    if (e.key === 'Enter') onSearch?.(value);
    else if (e.key === 'Escape' && value) {
      e.preventDefault();
      clear();
    }
  };
  const setRefs = (el: HTMLInputElement | null) => {
    inputRef.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };
  return (
    <div role="search" aria-label={label} className={['kp-search', `kp-search-${size}`, disabled && 'is-disabled', className].filter(Boolean).join(' ')}>
      <Search size={ICON_SIZE[size]} aria-hidden="true" className="kp-search__icon" />
      <input
        {...rest}
        ref={setRefs}
        type="search"
        aria-label={rest['aria-label'] ?? label}
        className="kp-search__input"
        placeholder={placeholder}
        value={value}
        disabled={disabled}
        onChange={e => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
      />
      {value && !disabled && (
        <button type="button" className="kp-search__clear" aria-label={clearLabel} onClick={clear}>
          <X size={ICON_SIZE[size]} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

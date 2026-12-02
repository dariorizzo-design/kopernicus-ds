import type { ComponentPropsWithRef, ReactNode } from 'react';
import { Check } from 'lucide-react';
import './Stepper.scss';

export type StepperOrientation = 'horizontal' | 'vertical';
/** Stato di un passo (Figma: Step › State; hover e focus li fa il browser). */
export type StepState = 'completed' | 'current' | 'upcoming' | 'error' | 'disabled';

export interface StepperStep {
  /** Titolo del passo (Figma: Title). */
  title: string;
  /** Testo sotto il titolo (Figma: Description / Show Description). */
  description?: ReactNode;
  /** Passo con un errore da correggere (Figma: State = error). */
  error?: boolean;
  /** Passo non disponibile (Figma: State = disabled). */
  disabled?: boolean;
}

export interface StepperProps extends Omit<ComponentPropsWithRef<'ol'>, 'children'> {
  /** I passi, in ordine. */
  steps: StepperStep[];
  /** Indice (da 0) del passo corrente: quelli prima sono completati, quelli dopo da fare. */
  current: number;
  /** Disposizione (Figma: Orientation). */
  orientation?: StepperOrientation;
  /** Nome per gli screen reader, es. "Nuova richiesta". */
  label?: string;
  /** Click su un passo già fatto (completato o con errore), con il suo indice: per tornarci. */
  onStepClick?: (index: number) => void;
}

const STATE_TEXT: Record<StepState, string> = {
  completed: 'completato',
  current: 'corrente',
  upcoming: 'da fare',
  error: 'errore',
  disabled: 'non disponibile',
};

/** Stato di un passo: disabled ed error vincono, poi la posizione rispetto al corrente. */
const stateOf = (step: StepperStep, index: number, current: number): StepState =>
  step.disabled ? 'disabled' : step.error ? 'error' : index < current ? 'completed' : index === current ? 'current' : 'upcoming';

/**
 * Avanzamento in più passi (Figma: Stepper e Step), orizzontale o verticale. Lo stato di ogni passo si ricava
 * da `current` (prima: completati, dopo: da fare), con `error` e `disabled` sul singolo passo.
 * Le linee sono primary fino al passo corrente. Con `onStepClick` i passi già fatti si cliccano per tornarci.
 */
export function Stepper({ steps, current, orientation = 'horizontal', label, onStepClick, className, ...rest }: StepperProps) {
  const total = steps.length;
  return (
    <ol aria-label={label} className={['kp-stepper', `kp-stepper-${orientation}`, className].filter(Boolean).join(' ')} {...rest}>
      {steps.map((step, i) => {
        const state = stateOf(step, i, current);
        const clickable = onStepClick !== undefined && (state === 'completed' || state === 'error');
        // Linea prima del passo: primary se si arriva qui (i <= current); linea dopo: primary se si è già andati oltre
        const startDone = i <= current;
        const endDone = i < current;
        const indicator = (
          <span className="kp-stepper__indicator" aria-hidden="true">
            {state === 'completed' ? <Check size={16} strokeWidth={3} /> : state === 'error' ? '!' : i + 1}
          </span>
        );
        const text = (
          <span className="kp-stepper__text">
            <span className="kp-stepper__title">{step.title}</span>
            {step.description && <span className="kp-stepper__description">{step.description}</span>}
            <span className="visually-hidden">{`, ${STATE_TEXT[state]}`}</span>
          </span>
        );
        const body = (
          <>
            <span className="visually-hidden">{`Passo ${i + 1} di ${total}: `}</span>
            {orientation === 'horizontal' ? (
              <span className="kp-stepper__top" aria-hidden="true">
                <span className={['kp-stepper__line', i === 0 && 'kp-stepper__line-hidden', startDone && 'kp-stepper__line-done'].filter(Boolean).join(' ')} />
                {indicator}
                <span className={['kp-stepper__line', i === total - 1 && 'kp-stepper__line-hidden', endDone && 'kp-stepper__line-done'].filter(Boolean).join(' ')} />
              </span>
            ) : (
              <span className="kp-stepper__rail" aria-hidden="true">
                {indicator}
                {i < total - 1 && <span className={['kp-stepper__line', endDone && 'kp-stepper__line-done'].filter(Boolean).join(' ')} />}
              </span>
            )}
            {text}
          </>
        );
        return (
          <li key={i} className={['kp-stepper__step', `kp-stepper__step-${state}`].join(' ')} aria-current={state === 'current' ? 'step' : undefined} aria-disabled={state === 'disabled' || undefined}>
            {clickable ? (
              <button type="button" className="kp-stepper__content kp-stepper__button" onClick={() => onStepClick!(i)}>
                {body}
              </button>
            ) : (
              <span className="kp-stepper__content">{body}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

import { useEffect, useId, useRef, useState, type ChangeEvent, type ComponentPropsWithRef, type DragEvent, type Ref } from 'react';
import { Check, CircleAlert, CircleCheck, CloudUpload, X } from 'lucide-react';
import { FormField, helpRowText } from '../FormField/FormField';
import { formatFileSize } from './formatFileSize';
import { buttonClassName } from '../Button/Button';
import { IconButton } from '../Button/IconButton';
import { FIELD_ICON_SIZE, type InputFieldValidation } from '../InputField/InputField';
import '../InputGroup/InputGroup.scss';
import './FileUpload.scss';

/** Aspetto (Figma: Type): campo con il bottone "Scegli file" oppure area dove trascinare il file. */
export type FileUploadType = 'input' | 'dropzone';

// Le prop Figma sono dichiarate per prime, nell'ordine del pannello Figma.
export interface FileUploadProps
  extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'value' | 'defaultValue' | 'onChange' | 'title' | 'multiple' | 'size' | 'children'> {
  /** Aspetto (Figma: Type). */
  type?: FileUploadType;
  /** Testo della label (Figma: Label text). Obbligatorio: è il nome accessibile del campo. */
  label: string;
  /** Label visibile (Figma: Show Label). Se `false` la label resta per gli screen reader. */
  showLabel?: boolean;
  /** Invito nella dropzone, prima di "scegli file" (Figma: Title). */
  title?: string;
  /** Formati e dimensione accettati, es. "PDF, DOC o JPG fino a 10 MB" (Figma: Help text / Show Help text). */
  helpText?: string;
  /** Messaggio mostrato con `validation` (Figma: Feedback text): l'errore, o "Caricamento completato". */
  feedback?: string;
  /** Campo disabilitato (Figma: State = disabled). */
  disabled?: boolean;
  /**
   * Esito (Figma: State = invalid / uploaded). Senza `validation`, con un file scelto il campo è verde (uploaded).
   * `invalid` imposta anche `aria-invalid`.
   */
  validation?: InputFieldValidation;
  /** File scelto, quando è la pagina a gestirlo (insieme a `onChange`). `null` = nessun file. */
  value?: File | null;
  /** File iniziale. */
  defaultValue?: File | null;
  /** Chiamata quando si sceglie, si trascina o si toglie il file (`null`). */
  onChange?: (file: File | null) => void;
  /** Riferimento all'elemento `<input type="file">`. */
  ref?: Ref<HTMLInputElement>;
}

/** Mette il file nell'<input> (o lo svuota), così parte con il form come un file scelto a mano. */
function setInputFile(input: HTMLInputElement | null, file: File | null) {
  if (!input) return;
  if (!file) {
    input.value = '';
    return;
  }
  if (input.files?.[0] === file) return;
  const transfer = new DataTransfer();
  transfer.items.add(file);
  input.files = transfer.files;
}

/**
 * Caricamento di un file (Figma: File Upload), come campo (Type = input) o area di trascinamento (Type = dropzone).
 * È un vero `<input type="file">` trasparente sopra il disegno: tastiera, screen reader, `accept`, `name` e invio
 * con il form funzionano come nel browser. Il file si può anche trascinare. Un file alla volta.
 */
export function FileUpload({
  type = 'input',
  label,
  showLabel = true,
  title = 'Trascina il file qui oppure',
  helpText,
  feedback,
  disabled = false,
  validation,
  value,
  defaultValue = null,
  onChange,
  id,
  className,
  ref,
  'aria-describedby': describedBy,
  ...rest
}: FileUploadProps) {
  const autoId = useId();
  const controlId = id ?? `kp-file-upload-${autoId}`;
  const helpId = `${controlId}-help`;
  const innerHelpId = `${controlId}-hint`;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [innerFile, setInnerFile] = useState<File | null>(defaultValue);
  const [dragging, setDragging] = useState(false);
  const file = value === undefined ? innerFile : value;
  const isDropzone = type === 'dropzone';

  // Il file della pagina (o il file iniziale) va anche nell'<input>
  useEffect(() => setInputFile(inputRef.current, file), [file]);

  const select = (next: File | null) => {
    if (value === undefined) setInnerFile(next);
    onChange?.(next);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    // Annullare la finestra di scelta non toglie il file già scelto
    const next = event.target.files?.[0];
    if (next) select(next);
    else setInputFile(event.target, file);
  };

  // Trascinamento: lo gestiamo noi (anche fuori dall'<input>), così il browser non apre il file nella pagina
  const handleDragOver = (event: DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = disabled ? 'none' : 'copy';
    if (!disabled) setDragging(true);
  };
  const handleDragLeave = (event: DragEvent) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
  };
  const handleDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    const dropped = event.dataTransfer.files[0];
    if (disabled || !dropped) return;
    setInputFile(inputRef.current, dropped);
    select(dropped);
  };

  const remove = () => {
    setInputFile(inputRef.current, null);
    select(null);
    inputRef.current?.focus();
  };

  // Aspetto: l'esito della pagina; senza, un file scelto è "uploaded" (verde)
  const look = validation ?? (file ? 'valid' : undefined);
  const { text } = helpRowText({ helpText: isDropzone ? undefined : helpText, feedback, validation });
  const ariaDescribedBy =
    [describedBy, isDropzone && helpText ? innerHelpId : undefined, text ? helpId : undefined].filter(Boolean).join(' ') || undefined;

  const input = (
    <input
      {...rest}
      ref={node => {
        inputRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
      id={controlId}
      type="file"
      className="kp-file-upload__input"
      disabled={disabled}
      aria-invalid={validation === 'invalid' || undefined}
      aria-describedby={ariaDescribedBy}
      onChange={handleChange}
    />
  );

  const controlClass = [
    'kp-file-upload__control',
    isDropzone ? 'kp-file-upload__dropzone' : 'kp-file-upload__field',
    look && `kp-file-upload-${look}`,
    disabled && 'kp-file-upload-disabled',
    dragging && 'kp-file-upload-dragging',
  ].filter(Boolean).join(' ');

  const ValidationIcon = look === 'invalid' ? CircleAlert : look === 'valid' ? Check : undefined;

  return (
    <FormField
      controlId={controlId}
      helpId={helpId}
      label={label}
      showLabel={showLabel}
      helpText={isDropzone ? undefined : helpText}
      feedback={feedback}
      validation={validation}
      className={['kp-file-upload', className].filter(Boolean).join(' ')}
    >
      <div className={controlClass} aria-disabled={disabled || undefined} onDragOver={handleDragOver} onDragEnter={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
        {input}
        {isDropzone ? (
          <>
            {file && look !== 'invalid' ? (
              <CircleCheck className="kp-file-upload__icon" size={32} aria-hidden="true" />
            ) : (
              <CloudUpload className="kp-file-upload__icon" size={32} aria-hidden="true" />
            )}
            {file ? (
              <div className="kp-file-upload__prompt">
                <span className="kp-file-upload__name">{file.name}</span>
                <span className="kp-file-upload__size">{formatFileSize(file.size)}</span>
                <IconButton
                  icon={X}
                  label={`Rimuovi ${file.name}`}
                  color="secondary"
                  variant="text"
                  size="sm"
                  disabled={disabled}
                  onClick={remove}
                  className="kp-file-upload__remove"
                />
              </div>
            ) : (
              <div className="kp-file-upload__prompt" aria-hidden="true">
                <span>{title}</span>
                <span className={buttonClassName('link', 'primary', 'md', 'kp-file-upload__link')}>scegli file</span>
              </div>
            )}
            {helpText && <p id={innerHelpId} className="kp-file-upload__hint">{helpText}</p>}
          </>
        ) : (
          <div className="input-group kp-input-group kp-input-group-md kp-input-group-addon-left" aria-hidden="true">
            <span className={buttonClassName('subtle', 'secondary', 'md', 'kp-input-group__button kp-file-upload__button')}>
              {file ? 'Cambia file' : 'Scegli file'}
            </span>
            <span
              className={[
                'kp-field kp-field-md kp-field-text',
                look && `kp-field-${look}`,
                disabled && 'kp-field-disabled',
                ValidationIcon && 'kp-field-end-1',
              ].filter(Boolean).join(' ')}
            >
              <span className="form-control kp-field__control">
                <span className={file ? 'kp-file-upload__value' : 'kp-file-upload__value kp-file-upload__placeholder'}>
                  {file ? file.name : 'Nessun file selezionato'}
                </span>
              </span>
              {ValidationIcon && (
                <span className="kp-field__end">
                  <ValidationIcon className="kp-field__icon kp-field__validation" size={FIELD_ICON_SIZE.md} />
                </span>
              )}
            </span>
          </div>
        )}
      </div>
    </FormField>
  );
}

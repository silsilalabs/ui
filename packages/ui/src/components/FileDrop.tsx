import {
  forwardRef,
  useId,
  useRef,
  useState,
  type DragEvent,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { File as FileIcon, Upload, X } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { Text } from '../foundations/Text.js';
import { VisuallyHidden } from '../foundations/VisuallyHidden.js';
import { cx } from '../lib/variants.js';
import { Button } from './Button.js';
import { Chip } from './Chip.js';
import { FormField } from './Form.js';

export interface FileDropProps {
  /** Visible label. */
  readonly label?: ReactNode;
  /** Help text under the drop zone. Hidden while there is an error. */
  readonly hint?: ReactNode;
  /** Error message. Shown in place of the built-in "too large" message. */
  readonly error?: ReactNode;
  /** Shows a required marker after the label. */
  readonly required?: boolean;
  /** Turns off the button and dropping. */
  readonly disabled?: boolean;
  /** File types the picker offers, as in the native `accept` attribute. */
  readonly accept?: string;
  /** Lets people pick or drop more than one file at a time. */
  readonly multiple?: boolean;
  /** Largest allowed file size. If any file is bigger, none are passed on and a "too large" error shows. */
  readonly maxSizeBytes?: number;
  /** Files to list under the drop zone. The app keeps this list. */
  readonly files?: readonly File[];
  /** Called with the picked or dropped files; only the first one unless `multiple` is set. */
  readonly onFiles: (files: File[]) => void;
  /** Called with the index of the file whose remove button was pressed. Without it, files have no remove button. */
  readonly onRemoveFile?: (index: number) => void;
  /** Class for the outer field wrapper. */
  readonly className?: string;
}

export const FileDrop = forwardRef<HTMLDivElement, FileDropProps>(function FileDrop(
  {
    label,
    hint,
    error,
    required = false,
    disabled = false,
    accept,
    multiple = false,
    maxSizeBytes,
    files = [],
    onFiles,
    onRemoveFile,
    className,
  },
  ref,
) {
  const { t } = useMessages();
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [sizeError, setSizeError] = useState<string | undefined>(undefined);

  function processFiles(list: FileList | null) {
    if (!list || disabled) return;
    const picked = Array.from(list);
    if (maxSizeBytes !== undefined) {
      const tooLarge = picked.some((file) => file.size > maxSizeBytes);
      if (tooLarge) {
        setSizeError(t('input.fileTooLarge'));
        return;
      }
    }
    setSizeError(undefined);
    onFiles(multiple ? picked : picked.slice(0, 1));
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    processFiles(event.dataTransfer.files);
  }

  const combinedError = error ?? sizeError;

  return (
    <FormField
      label={label}
      htmlFor={id}
      hint={hint}
      error={combinedError}
      required={required}
      className={className}
    >
      <div
        ref={ref}
        className={cx(
          'sl-file-drop',
          dragging && 'sl-file-drop--dragging',
          Boolean(combinedError) && 'sl-file-drop--invalid',
          disabled && 'sl-file-drop--disabled',
        )}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <Icon icon={Upload} size="lg" tone="muted" />
        <Text variant="label" tone="muted">
          {t('input.fileDropTitle')}
        </Text>
        <Button variant="secondary" disabled={disabled} onClick={() => inputRef.current?.click()}>
          {t('input.fileDropButton')}
        </Button>
        <VisuallyHidden>
          <input
            ref={inputRef}
            id={id}
            type="file"
            accept={accept}
            multiple={multiple}
            disabled={disabled}
            onChange={(e) => {
              processFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </VisuallyHidden>
      </div>
      {files.length > 0 && (
        <ul className="sl-file-drop__list">
          {files.map((file, idx) => (
            <li key={`${file.name}-${idx}`}>
              <Chip
                removeLabel={file.name}
                {...(onRemoveFile && !disabled ? { onRemove: () => onRemoveFile(idx) } : {})}
              >
                {file.name}
              </Chip>
            </li>
          ))}
        </ul>
      )}
    </FormField>
  );
});

FileDrop.displayName = 'FileDrop';

export interface FileInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'value' | 'defaultValue' | 'onChange' | 'multiple' | 'size'
> {
  /** Visible label. */
  readonly label?: ReactNode;
  /** Help text under the field, linked with `aria-describedby`. Hidden while there is an error. */
  readonly hint?: ReactNode;
  /** Error message. Shown in place of the built-in "too large" message. */
  readonly error?: ReactNode;
  /** Shows "(Optional)" after the label. */
  readonly optional?: boolean;
  /** Largest allowed file size. A bigger file shows a "too large" error and the value stays as it was. */
  readonly maxSizeBytes?: number;
  /** The chosen file, or `null` for none. */
  readonly value?: File | null;
  /** Called with the chosen file, or null when it is cleared. */
  readonly onChange?: (file: File | null) => void;
  /** Show a clear button once a file is chosen. Defaults to true. */
  readonly clearable?: boolean;
  /** Class for the outer field wrapper. `className` goes on the control row. */
  readonly containerClassName?: string;
}

/**
 * Compact single-file input that sits in a form row like a text field. The
 * native file input covers the control, so the label, keyboard and screen
 * reader behaviour are the platform's own.
 */
export const FileInput = forwardRef<HTMLInputElement, FileInputProps>(function FileInput(
  {
    id: providedId,
    label,
    hint,
    error,
    required = false,
    optional = false,
    disabled = false,
    maxSizeBytes,
    value = null,
    onChange,
    clearable = true,
    className,
    containerClassName,
    'aria-describedby': ariaDescribedBy,
    ...rest
  },
  ref,
) {
  const { t } = useMessages();
  const autoId = useId();
  const id = providedId ?? autoId;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const [sizeError, setSizeError] = useState<string | undefined>(undefined);
  const combinedError = error ?? sizeError;
  const describedBy =
    [
      ariaDescribedBy,
      combinedError ? errorId : undefined,
      !combinedError && hint ? hintId : undefined,
    ]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <FormField
      label={label}
      htmlFor={id}
      hint={hint}
      hintId={hintId}
      error={combinedError}
      errorId={errorId}
      required={required}
      optional={optional}
      className={containerClassName}
    >
      <div
        className={cx(
          'sl-control',
          'sl-file-input',
          Boolean(combinedError) && 'sl-control--invalid',
          disabled && 'sl-control--disabled',
          className,
        )}
      >
        <span className="sl-control__affix">
          <Icon icon={FileIcon} size="sm" />
        </span>
        <span className={cx('sl-file-input__name', !value && 'sl-file-input__name--empty')}>
          {value ? value.name : t('input.noFileChosen')}
        </span>
        <span className="sl-file-input__button" aria-hidden="true">
          {t('input.fileDropButton')}
        </span>
        <input
          ref={ref}
          id={id}
          type="file"
          className="sl-file-input__native"
          required={required && !value}
          disabled={disabled}
          aria-invalid={combinedError ? true : undefined}
          aria-describedby={describedBy}
          onChange={(e) => {
            const file = e.target.files?.[0] ?? null;
            e.target.value = '';
            if (!file) return;
            if (maxSizeBytes !== undefined && file.size > maxSizeBytes) {
              setSizeError(t('input.fileTooLarge'));
              return;
            }
            setSizeError(undefined);
            onChange?.(file);
          }}
          {...rest}
        />
        {clearable && value && !disabled && (
          <button
            type="button"
            className="sl-control__action sl-file-input__clear"
            aria-label={t('input.removeItem', { item: value.name })}
            onClick={() => {
              setSizeError(undefined);
              onChange?.(null);
            }}
          >
            <Icon icon={X} size="sm" />
          </button>
        )}
      </div>
    </FormField>
  );
});

FileInput.displayName = 'FileInput';

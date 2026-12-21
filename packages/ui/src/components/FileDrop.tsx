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
  readonly label?: ReactNode;
  readonly hint?: ReactNode;
  readonly error?: ReactNode;
  readonly required?: boolean;
  readonly disabled?: boolean;
  readonly accept?: string;
  readonly multiple?: boolean;
  readonly maxSizeBytes?: number;
  readonly files?: readonly File[];
  readonly onFiles: (files: File[]) => void;
  readonly onRemoveFile?: (index: number) => void;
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
  readonly label?: ReactNode;
  readonly hint?: ReactNode;
  readonly error?: ReactNode;
  readonly optional?: boolean;
  readonly maxSizeBytes?: number;
  /** The chosen file, or `null` for none. */
  readonly value?: File | null;
  readonly onChange?: (file: File | null) => void;
  /** Show a clear button once a file is chosen. Defaults to true. */
  readonly clearable?: boolean;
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

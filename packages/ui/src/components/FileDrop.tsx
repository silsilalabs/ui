import { forwardRef, useId, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { Upload } from 'lucide-react';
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

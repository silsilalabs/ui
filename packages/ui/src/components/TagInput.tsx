import {
  forwardRef,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { useMessages } from '../foundations/MessagesContext.js';
import { cx } from '../lib/variants.js';
import { FormField } from './Form.js';
import { Tag } from './Tag.js';

export interface TagInputProps {
  /** Visible label. */
  readonly label?: ReactNode;
  /** Help text under the field. Hidden while `error` is set. */
  readonly hint?: ReactNode;
  /** Error message. Marks the input invalid and takes the place of the hint. */
  readonly error?: ReactNode;
  /** Shows a required marker after the label. */
  readonly required?: boolean;
  /** Turns off typing and tag removal. */
  readonly disabled?: boolean;
  /** Shown while there are no tags. Defaults to the "Add a tag…" message. */
  readonly placeholder?: string;
  /** Current tags. The app keeps this list. */
  readonly values: readonly string[];
  /** Called with the new list after a tag is added or removed. */
  readonly onChange: (nextTags: string[]) => void;
  /** Tags offered in a list while typing. Ones already added are left out. */
  readonly suggestions?: readonly string[];
  /** Most tags allowed. The text input turns off at the limit. */
  readonly maxTags?: number;
  /** Class for the outer field wrapper. */
  readonly className?: string;
}

export const TagInput = forwardRef<HTMLInputElement, TagInputProps>(function TagInput(
  {
    label,
    hint,
    error,
    required = false,
    disabled = false,
    placeholder,
    values,
    onChange,
    suggestions = [],
    maxTags,
    className,
  },
  ref,
) {
  const { t } = useMessages();
  const id = useId();
  const listboxId = `${id}-suggestions`;
  const [draft, setDraft] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const availableSuggestions = useMemo(() => {
    const q = draft.trim().toLowerCase();
    return suggestions.filter(
      (s) => !values.includes(s) && (q === '' || s.toLowerCase().includes(q)),
    );
  }, [suggestions, values, draft]);

  function addTag(raw: string) {
    const cleaned = raw.trim();
    if (!cleaned) return;
    if (values.includes(cleaned)) {
      setDraft('');
      return;
    }
    if (maxTags !== undefined && values.length >= maxTags) return;
    onChange([...values, cleaned]);
    setDraft('');
  }

  function removeTag(tag: string) {
    onChange(values.filter((v) => v !== tag));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      addTag(draft);
    } else if (event.key === 'Backspace' && draft === '' && values.length > 0) {
      onChange(values.slice(0, -1));
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  }

  return (
    <FormField
      label={label}
      htmlFor={id}
      hint={hint}
      hintId={`${id}-hint`}
      error={error}
      errorId={`${id}-error`}
      required={required}
      className={className}
    >
      <div
        ref={containerRef}
        className={cx(
          'sl-chip-input',
          Boolean(error) && 'sl-chip-input--invalid',
          disabled && 'sl-chip-input--disabled',
        )}
        onBlur={(e) => {
          if (!containerRef.current?.contains(e.relatedTarget as Node | null)) {
            if (draft.trim()) addTag(draft);
            setOpen(false);
          }
        }}
      >
        {values.map((tag) => (
          <Tag
            key={tag}
            tone="primary"
            removeLabel={tag}
            {...(!disabled ? { onRemove: () => removeTag(tag) } : {})}
          >
            {tag}
          </Tag>
        ))}
        <input
          ref={ref}
          id={id}
          type="text"
          disabled={disabled || (maxTags !== undefined && values.length >= maxTags)}
          value={draft}
          aria-invalid={error ? true : undefined}
          {...(error || hint ? { 'aria-describedby': error ? `${id}-error` : `${id}-hint` } : {})}
          aria-controls={
            open && !disabled && availableSuggestions.length > 0 ? listboxId : undefined
          }
          placeholder={values.length === 0 ? (placeholder ?? t('input.tagPlaceholder')) : ''}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setDraft(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          className="sl-chip-input__field"
        />
        {open && !disabled && availableSuggestions.length > 0 && (
          <div id={listboxId} role="listbox" className="sl-chip-input__dropdown">
            {availableSuggestions.map((suggestion) => (
              <div
                key={suggestion}
                role="option"
                aria-selected={false}
                className="sl-listbox-option"
                onMouseDown={(e) => {
                  e.preventDefault();
                  addTag(suggestion);
                }}
              >
                {suggestion}
              </div>
            ))}
          </div>
        )}
      </div>
    </FormField>
  );
});

TagInput.displayName = 'TagInput';

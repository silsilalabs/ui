import { forwardRef, useId, type ReactNode } from 'react';
import { Search, X } from 'lucide-react';
import {
  Button as AriaButton,
  Input as AriaInput,
  Label as AriaLabel,
  SearchField as AriaSearchField,
  type SearchFieldProps as AriaSearchFieldProps,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { cx } from '../lib/variants.js';
import { Spinner } from './Spinner.js';

export interface SearchFieldProps extends Omit<AriaSearchFieldProps, 'children'> {
  /** Visible label. Without one, the placeholder is used as the accessible name. */
  readonly label?: ReactNode;
  /** Placeholder text. Defaults to the "Search…" message. */
  readonly placeholder?: string;
  /** Shows a spinner in place of the clear button. */
  readonly loading?: boolean;
  readonly className?: string;
}

export const SearchField = forwardRef<HTMLDivElement, SearchFieldProps>(function SearchField(
  { label, placeholder, loading = false, isDisabled = false, className, ...rest },
  ref,
) {
  const { t } = useMessages();
  const autoId = useId();
  const effectivePlaceholder = placeholder ?? t('input.searchPlaceholder');

  return (
    <AriaSearchField
      ref={ref}
      isDisabled={isDisabled}
      className={cx('sl-field', className)}
      {...(!label ? { 'aria-label': effectivePlaceholder } : {})}
      {...rest}
    >
      {({ state }) => (
        <>
          {label !== undefined && (
            <AriaLabel htmlFor={autoId} className="sl-field__label-row">
              {label}
            </AriaLabel>
          )}
          <div className={cx('sl-control', isDisabled && 'sl-control--disabled')}>
            <span className="sl-control__affix" aria-hidden="true">
              <Icon icon={Search} size="sm" />
            </span>
            <AriaInput
              id={autoId}
              placeholder={effectivePlaceholder}
              className="sl-control__input"
            />
            {loading ? (
              <Spinner size="xs" decorative />
            ) : (
              state.value.length > 0 && (
                <AriaButton aria-label={t('input.clear')} className="sl-control__action">
                  <Icon icon={X} size="xs" />
                </AriaButton>
              )
            )}
          </div>
        </>
      )}
    </AriaSearchField>
  );
});

SearchField.displayName = 'SearchField';

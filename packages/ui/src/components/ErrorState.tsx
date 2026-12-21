import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { AlertTriangle, RotateCw, WifiOff, type LucideIcon } from 'lucide-react';
import { Heading, type HeadingLevel } from '../foundations/Heading.js';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { Text } from '../foundations/Text.js';
import { cx } from '../lib/variants.js';
import { Button } from './Button.js';

export type ErrorStateVariant = 'generic' | 'offline' | 'timeout' | 'server';

export interface ErrorStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  readonly variant?: ErrorStateVariant;
  readonly icon?: LucideIcon;
  readonly title?: ReactNode;
  readonly description?: ReactNode;
  readonly onRetry?: () => void;
  readonly retryLabel?: string;
  readonly retrying?: boolean;
  readonly action?: ReactNode;
  /** Heading level for the title, so it fits the page outline. Defaults to 3. */
  readonly headingLevel?: HeadingLevel;
}

export const ErrorState = forwardRef<HTMLDivElement, ErrorStateProps>(function ErrorState(
  {
    variant = 'generic',
    icon,
    title,
    description,
    onRetry,
    retryLabel,
    retrying = false,
    action,
    headingLevel = 3,
    className,
    ...rest
  },
  ref,
) {
  const { t } = useMessages();
  const IconComponent = icon ?? (variant === 'offline' ? WifiOff : AlertTriangle);
  const defaultTitle = variant === 'offline' ? t('error.offlineTitle') : t('error.title');
  const defaultBody =
    variant === 'offline'
      ? t('error.network.offline')
      : variant === 'timeout'
        ? t('error.network.timeout')
        : variant === 'server'
          ? t('error.network.server')
          : t('error.generic');

  return (
    <div
      ref={ref}
      role="alert"
      className={cx('sl-state-box sl-state-box--error', className)}
      {...rest}
    >
      <span className="sl-state-box__icon" aria-hidden="true">
        <Icon icon={IconComponent} size="lg" />
      </span>
      <Heading level={headingLevel} size="section">
        {title ?? defaultTitle}
      </Heading>
      <Text variant="label" tone="muted" className="sl-state-box__body">
        {description ?? defaultBody}
      </Text>
      {(onRetry || action) && (
        <div className="sl-state-box__actions">
          {onRetry && (
            <Button variant="primary" leadingIcon={RotateCw} loading={retrying} onClick={onRetry}>
              {retryLabel ?? t('action.retry')}
            </Button>
          )}
          {action}
        </div>
      )}
    </div>
  );
});

ErrorState.displayName = 'ErrorState';

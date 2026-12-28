import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { Inbox, SearchX, SlidersHorizontal, FileQuestion, type LucideIcon } from 'lucide-react';
import { Heading, type HeadingLevel } from '../foundations/Heading.js';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { Text } from '../foundations/Text.js';
import { cx } from '../lib/variants.js';

export type EmptyStateVariant = 'default' | 'no-results' | 'no-filter-matches' | 'not-found';

const DEFAULTS: Readonly<
  Record<
    EmptyStateVariant,
    {
      readonly icon: LucideIcon;
      readonly titleKey:
        | 'empty.nothingHere.title'
        | 'empty.noResults.title'
        | 'empty.noFilterMatches.title'
        | 'empty.notFound.title';
      readonly bodyKey:
        | 'empty.nothingHere.body'
        | 'empty.noResults.body'
        | 'empty.noFilterMatches.body'
        | 'empty.notFound.body';
    }
  >
> = {
  default: {
    icon: Inbox,
    titleKey: 'empty.nothingHere.title',
    bodyKey: 'empty.nothingHere.body',
  },
  'no-results': {
    icon: SearchX,
    titleKey: 'empty.noResults.title',
    bodyKey: 'empty.noResults.body',
  },
  'no-filter-matches': {
    icon: SlidersHorizontal,
    titleKey: 'empty.noFilterMatches.title',
    bodyKey: 'empty.noFilterMatches.body',
  },
  'not-found': {
    icon: FileQuestion,
    titleKey: 'empty.notFound.title',
    bodyKey: 'empty.notFound.body',
  },
};

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Picks the default icon, title and text. */
  readonly variant?: EmptyStateVariant;
  /** Replaces the variant's icon. */
  readonly icon?: LucideIcon;
  /** Replaces the variant's title. */
  readonly title?: ReactNode;
  /** Replaces the variant's text. */
  readonly description?: ReactNode;
  /** Button or link under the text, such as "Add transaction". */
  readonly action?: ReactNode;
  /** Heading level for the title, so it fits the page outline. Defaults to 3. */
  readonly headingLevel?: HeadingLevel;
}

export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(function EmptyState(
  { variant = 'default', icon, title, description, action, headingLevel = 3, className, ...rest },
  ref,
) {
  const { t } = useMessages();
  const preset = DEFAULTS[variant];
  const IconComponent = icon ?? preset.icon;

  return (
    <div ref={ref} className={cx('sl-state-box', className)} {...rest}>
      <span className="sl-state-box__icon" aria-hidden="true">
        <Icon icon={IconComponent} size="lg" />
      </span>
      <Heading level={headingLevel} size="section">
        {title ?? t(preset.titleKey)}
      </Heading>
      <Text variant="label" tone="muted" className="sl-state-box__body">
        {description ?? t(preset.bodyKey)}
      </Text>
      {action && <div className="sl-state-box__actions">{action}</div>}
    </div>
  );
});

EmptyState.displayName = 'EmptyState';

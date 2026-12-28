import { forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Heading, type HeadingLevel } from '../foundations/Heading.js';
import { Icon } from '../foundations/Icon.js';
import { cx } from '../lib/variants.js';

export interface FeatureGridItem {
  /** Stable key. Falls back to the index. */
  readonly id?: string;
  readonly icon?: LucideIcon;
  readonly title: ReactNode;
  readonly description?: ReactNode;
}

export interface FeatureGridProps extends HTMLAttributes<HTMLUListElement> {
  /** Features to list, each with a title, optional icon and description. */
  readonly features: readonly FeatureGridItem[];
  /** Columns on wide screens. Tablets show two and phones one. Defaults to 3. */
  readonly columns?: 2 | 3 | 4;
  /** Heading level for each feature title. Defaults to 3, under a Section's h2. */
  readonly headingLevel?: HeadingLevel;
}

/**
 * A list of product features, each with an optional icon, a short title and a
 * sentence or two. Renders as a real list so screen readers announce the count.
 */
export const FeatureGrid = forwardRef<HTMLUListElement, FeatureGridProps>(function FeatureGrid(
  { features, columns = 3, headingLevel = 3, className, style, ...rest },
  ref,
) {
  return (
    <ul
      ref={ref}
      className={cx('sl-feature-grid', className)}
      style={{ '--sl-feature-cols': columns, ...style } as CSSProperties}
      {...rest}
    >
      {features.map((feature, index) => (
        <li key={feature.id ?? index} className="sl-feature-grid__item">
          {feature.icon && (
            <span className="sl-feature-grid__icon" aria-hidden="true">
              <Icon icon={feature.icon} size="md" />
            </span>
          )}
          <Heading level={headingLevel} size="section" tone="inherit">
            {feature.title}
          </Heading>
          {feature.description != null && (
            <p className="sl-feature-grid__body">{feature.description}</p>
          )}
        </li>
      ))}
    </ul>
  );
});

FeatureGrid.displayName = 'FeatureGrid';

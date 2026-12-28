import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react';
import { Heading, type HeadingLevel } from '../foundations/Heading.js';
import { cx } from '../lib/variants.js';

export type MarketingTone = 'plain' | 'sunken' | 'brand';
export type MarketingAlign = 'start' | 'center';
export type SectionTitleSize = 'display-lg' | 'display' | 'title';

export interface SectionProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Short label above the title, such as "Why Sifr". */
  readonly eyebrow?: ReactNode;
  /** Section title. When set, it also names the section's landmark. */
  readonly title?: ReactNode;
  /** One or two sentences under the title. */
  readonly description?: ReactNode;
  /** Heading level for the title, so it fits the page outline. Defaults to 2. */
  readonly headingLevel?: HeadingLevel;
  /** Defaults to `display`. */
  readonly titleSize?: SectionTitleSize;
  /** Alignment of the eyebrow, title and description. Defaults to `start`. */
  readonly align?: MarketingAlign;
  /** Background: page canvas, a sunken band, or the brand's secondary colour. Defaults to `plain`. */
  readonly tone?: MarketingTone;
  /** Body content under the header, such as a FeatureGrid. */
  readonly children?: ReactNode;
}

/**
 * A full-width band on a marketing page: eyebrow, title and description over
 * any content. Content is held to a readable max width and centred. The section
 * is labelled by its title, so it shows up as a landmark region.
 */
export const Section = forwardRef<HTMLElement, SectionProps>(function Section(
  {
    eyebrow,
    title,
    description,
    headingLevel = 2,
    titleSize = 'display',
    align = 'start',
    tone = 'plain',
    className,
    children,
    ...rest
  },
  ref,
) {
  const titleId = useId();
  const hasHeader = eyebrow != null || title != null || description != null;

  return (
    <section
      ref={ref}
      aria-labelledby={title != null && rest['aria-label'] === undefined ? titleId : undefined}
      className={cx('sl-mkt-band', `sl-mkt-band--${tone}`, 'sl-section', className)}
      {...rest}
    >
      <div className="sl-mkt-container">
        {hasHeader && (
          <div className={cx('sl-mkt-header', align === 'center' && 'sl-mkt-header--center')}>
            {eyebrow != null && <p className="sl-mkt-eyebrow">{eyebrow}</p>}
            {title != null && (
              <Heading id={titleId} level={headingLevel} size={titleSize} tone="inherit">
                {title}
              </Heading>
            )}
            {description != null && <p className="sl-mkt-lede">{description}</p>}
          </div>
        )}
        {children != null && <div className="sl-section__body">{children}</div>}
      </div>
    </section>
  );
});

Section.displayName = 'Section';

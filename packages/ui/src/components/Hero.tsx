import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react';
import { Heading, type HeadingLevel } from '../foundations/Heading.js';
import { cx } from '../lib/variants.js';
import type { MarketingAlign, MarketingTone } from './Section.js';

export interface HeroProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Short label above the title, such as the product name or a launch note. */
  readonly eyebrow?: ReactNode;
  /** The page title, rendered as a display heading. */
  readonly title: ReactNode;
  /** One or two sentences that say what the product does. */
  readonly description?: ReactNode;
  /** Calls to action, usually one or two ButtonLinks. */
  readonly actions?: ReactNode;
  /** A screenshot, illustration or Logo. Sits beside the text on wide screens and below it on phones. */
  readonly media?: ReactNode;
  /** Small print under the actions, such as "Free while in beta". */
  readonly note?: ReactNode;
  /** `xl` uses display-xl (64/72), `lg` uses display-lg (48/56). Both step down on phones. Defaults to `xl`. */
  readonly size?: 'xl' | 'lg';
  /** Defaults to 1: a page has one hero and it carries the page title. */
  readonly headingLevel?: HeadingLevel;
  /** Defaults to `start`. Centred heroes put media under the text at every width. */
  readonly align?: MarketingAlign;
  /** Defaults to `plain`. */
  readonly tone?: MarketingTone;
}

/**
 * The opening band of a marketing page: eyebrow, a large title, a short
 * description, calls to action and optional media. Colours, type and spacing
 * all come from tokens, so it follows the active brand and theme.
 */
export const Hero = forwardRef<HTMLElement, HeroProps>(function Hero(
  {
    eyebrow,
    title,
    description,
    actions,
    media,
    note,
    size = 'xl',
    headingLevel = 1,
    align = 'start',
    tone = 'plain',
    className,
    ...rest
  },
  ref,
) {
  const titleId = useId();

  return (
    <section
      ref={ref}
      aria-labelledby={rest['aria-label'] === undefined ? titleId : undefined}
      className={cx(
        'sl-mkt-band',
        `sl-mkt-band--${tone}`,
        'sl-hero',
        align === 'center' && 'sl-hero--center',
        media != null && 'sl-hero--with-media',
        className,
      )}
      {...rest}
    >
      <div className="sl-mkt-container sl-hero__inner">
        <div className={cx('sl-mkt-header', align === 'center' && 'sl-mkt-header--center')}>
          {eyebrow != null && <p className="sl-mkt-eyebrow">{eyebrow}</p>}
          <Heading
            id={titleId}
            level={headingLevel}
            size={size === 'lg' ? 'display-lg' : 'display-xl'}
            tone="inherit"
          >
            {title}
          </Heading>
          {description != null && <p className="sl-mkt-lede sl-hero__lede">{description}</p>}
          {actions != null && <div className="sl-hero__actions">{actions}</div>}
          {note != null && <p className="sl-hero__note">{note}</p>}
        </div>
        {media != null && <div className="sl-hero__media">{media}</div>}
      </div>
    </section>
  );
});

Hero.displayName = 'Hero';

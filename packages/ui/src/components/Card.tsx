import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { Heading } from '../foundations/Heading.js';
import { Text } from '../foundations/Text.js';
import { cx, variants, type VariantProps } from '../lib/variants.js';

export type ContainerElement = 'section' | 'article' | 'div' | 'aside';

const panelVariants = variants({
  base: 'sl-panel',
  variants: {
    elevation: {
      flat: '',
      raised: 'sl-panel--raised',
      sunken: 'sl-panel--sunken',
    },
  },
  defaultVariants: {
    elevation: 'flat',
  },
});

export interface PanelProps
  extends HTMLAttributes<HTMLElement>, VariantProps<typeof panelVariants> {
  /** Element to render. Defaults to `section`. */
  readonly as?: ContainerElement;
}

/**
 * Framed container with zero padding. Direct children must be
 * PanelHeading, PanelBody, PanelInset, PanelFooter, or PanelBleed.
 */
export const Panel = forwardRef<HTMLElement, PanelProps>(function Panel(
  { as = 'section', elevation, className, ...rest },
  ref,
) {
  const Component = as as 'section';
  return (
    <Component
      ref={ref as React.Ref<HTMLElement>}
      className={panelVariants({
        ...(elevation !== undefined ? { elevation } : {}),
        ...(className !== undefined ? { className } : {}),
      })}
      {...rest}
    />
  );
});

Panel.displayName = 'Panel';

export interface PanelHeadingProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Heading text, rendered as a section-sized heading. Ignored when you pass `children`. */
  readonly title?: ReactNode;
  /** Muted line under the title. */
  readonly subtitle?: ReactNode;
  /** Buttons or menus shown at the end of the heading row. */
  readonly actions?: ReactNode;
  /** Level of the title's heading element, so it fits the page outline. Defaults to 2. */
  readonly headingLevel?: 2 | 3 | 4;
}

export const PanelHeading = forwardRef<HTMLDivElement, PanelHeadingProps>(function PanelHeading(
  { title, subtitle, actions, headingLevel = 2, className, children, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={cx('sl-panel__heading', className)} {...rest}>
      {children ?? (
        <>
          <div className="sl-panel__heading-text">
            {title && (
              <Heading level={headingLevel} size="section">
                {title}
              </Heading>
            )}
            {subtitle && (
              <Text variant="label" tone="muted">
                {subtitle}
              </Text>
            )}
          </div>
          {actions && <div className="sl-panel__heading-actions">{actions}</div>}
        </>
      )}
    </div>
  );
});

PanelHeading.displayName = 'PanelHeading';

export const PanelBody = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function PanelBody({ className, ...rest }, ref) {
    return <div ref={ref} className={cx('sl-panel__body', className)} {...rest} />;
  },
);

PanelBody.displayName = 'PanelBody';

export const PanelInset = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function PanelInset({ className, ...rest }, ref) {
    return <div ref={ref} className={cx('sl-panel__inset', className)} {...rest} />;
  },
);

PanelInset.displayName = 'PanelInset';

export const PanelFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function PanelFooter({ className, ...rest }, ref) {
    return <div ref={ref} className={cx('sl-panel__footer', className)} {...rest} />;
  },
);

PanelFooter.displayName = 'PanelFooter';

export const PanelBleed = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function PanelBleed({ className, ...rest }, ref) {
    return <div ref={ref} className={cx('sl-panel__bleed', className)} {...rest} />;
  },
);

PanelBleed.displayName = 'PanelBleed';

const cardVariants = variants({
  base: 'sl-card',
  variants: {
    variant: {
      surface: '',
      raised: 'sl-card--raised',
      sunken: 'sl-card--sunken',
    },
    interactive: {
      true: 'sl-card--interactive',
      false: '',
    },
    padding: {
      '3': 'sl-card--pad-3',
      '4': 'sl-card--pad-4',
      '5': 'sl-card--pad-5',
    },
  },
  defaultVariants: {
    variant: 'surface',
    interactive: false,
    padding: '4',
  },
});

export interface CardProps extends HTMLAttributes<HTMLElement>, VariantProps<typeof cardVariants> {
  /** Element to render. Defaults to `article`. */
  readonly as?: ContainerElement;
}

export const Card = forwardRef<HTMLElement, CardProps>(function Card(
  { as = 'article', variant, interactive, padding, className, ...rest },
  ref,
) {
  const Component = as as 'article';
  return (
    <Component
      ref={ref as React.Ref<HTMLElement>}
      className={cardVariants({
        ...(variant !== undefined ? { variant } : {}),
        ...(interactive !== undefined ? { interactive } : {}),
        ...(padding !== undefined ? { padding } : {}),
        ...(className !== undefined ? { className } : {}),
      })}
      {...rest}
    />
  );
});

Card.displayName = 'Card';

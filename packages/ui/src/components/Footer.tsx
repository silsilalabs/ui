import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { ExternalLink } from 'lucide-react';
import { Heading, type HeadingLevel } from '../foundations/Heading.js';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { VisuallyHidden } from '../foundations/VisuallyHidden.js';
import { cx } from '../lib/variants.js';

export interface FooterLink {
  readonly label: ReactNode;
  readonly href: string;
  /** Opens in a new tab with rel="noopener noreferrer" and an external-link hint. */
  readonly external?: boolean;
}

export interface FooterLinkGroup {
  /** Stable key. Falls back to the index. */
  readonly id?: string;
  readonly title: ReactNode;
  readonly links: readonly FooterLink[];
}

export interface FooterProps extends HTMLAttributes<HTMLElement> {
  /** Usually a Logo lockup. */
  readonly brand?: ReactNode;
  /** One line under the brand. */
  readonly tagline?: ReactNode;
  /** Columns of links, such as Product, Company and Legal. */
  readonly groups?: readonly FooterLinkGroup[];
  /** Bottom row, such as "© 2026 Silsila Labs". */
  readonly legal?: ReactNode;
  /** Heading level for group titles. Defaults to 2. */
  readonly headingLevel?: HeadingLevel;
  /** Name of the link navigation landmark. Defaults to the "Footer" message. */
  readonly navLabel?: string;
  /** Extra content between the links and the legal row, such as a language switcher. */
  readonly children?: ReactNode;
}

/**
 * The page footer for marketing sites: brand and tagline, grouped links in a
 * labelled navigation landmark, and a legal row. Token-driven, so it follows
 * the active brand and theme.
 */
export const Footer = forwardRef<HTMLElement, FooterProps>(function Footer(
  { brand, tagline, groups = [], legal, headingLevel = 2, navLabel, className, children, ...rest },
  ref,
) {
  const { t } = useMessages();

  return (
    <footer ref={ref} className={cx('sl-site-footer', className)} {...rest}>
      <div className="sl-mkt-container">
        <div className="sl-site-footer__top">
          {(brand != null || tagline != null) && (
            <div className="sl-site-footer__brand">
              {brand}
              {tagline != null && <p className="sl-site-footer__tagline">{tagline}</p>}
            </div>
          )}
          {groups.length > 0 && (
            <nav aria-label={navLabel ?? t('nav.footer')} className="sl-site-footer__nav">
              {groups.map((group, index) => (
                <div key={group.id ?? index} className="sl-site-footer__group">
                  <Heading level={headingLevel} size="body" tone="inherit">
                    {group.title}
                  </Heading>
                  <ul className="sl-site-footer__links">
                    {group.links.map((link) => (
                      <li key={link.href}>
                        <a
                          href={link.href}
                          className="sl-site-footer__link"
                          {...(link.external
                            ? { target: '_blank', rel: 'noopener noreferrer' }
                            : {})}
                        >
                          {link.label}
                          {link.external && (
                            <>
                              <Icon icon={ExternalLink} size="xs" flipInRtl />
                              <VisuallyHidden> {t('a11y.opensInNewTab')}</VisuallyHidden>
                            </>
                          )}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          )}
        </div>
        {children != null && <div className="sl-site-footer__extra">{children}</div>}
        {legal != null && <div className="sl-site-footer__legal">{legal}</div>}
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';

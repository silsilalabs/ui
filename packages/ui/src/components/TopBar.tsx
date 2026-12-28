import { forwardRef, useEffect, useState, type HTMLAttributes, type ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Heading } from '../foundations/Heading.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { Text } from '../foundations/Text.js';
import { cx } from '../lib/variants.js';
import { IconButton } from './IconButton.js';

export interface TopBarProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Page title, rendered as the page's `h1`. */
  readonly title?: ReactNode;
  /** One line under the title. Hidden while the bar is compact. */
  readonly subtitle?: ReactNode;
  /** Content before the title, after the back button, such as an icon or avatar. */
  readonly leading?: ReactNode;
  /** Shows a back button at the start of the bar and calls this when it is pressed. */
  readonly onBack?: () => void;
  /** Accessible name for the back button. Defaults to the "Back" message. */
  readonly backLabel?: string;
  /** Buttons at the end of the bar. */
  readonly actions?: ReactNode;
  /** Shrinks the bar once the window scrolls past 24px. Defaults to `true`. */
  readonly compactOnScroll?: boolean;
  /** Forces the compact or full state and ignores scrolling. */
  readonly compact?: boolean;
}

export const TopBar = forwardRef<HTMLElement, TopBarProps>(function TopBar(
  {
    title,
    subtitle,
    leading,
    onBack,
    backLabel,
    actions,
    compactOnScroll = true,
    compact: forcedCompact,
    className,
    ...rest
  },
  ref,
) {
  const { t } = useMessages();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!compactOnScroll || typeof window === 'undefined') return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [compactOnScroll]);

  const isCompact = forcedCompact ?? scrolled;

  return (
    <header
      ref={ref}
      className={cx('sl-topbar', isCompact && 'sl-topbar--compact', className)}
      {...rest}
    >
      <div className="sl-topbar__start">
        {onBack && (
          <IconButton
            icon={ArrowLeft}
            label={backLabel ?? t('action.back')}
            variant="text"
            size="sm"
            flipInRtl
            onClick={onBack}
          />
        )}
        {leading}
        {(title !== undefined || subtitle !== undefined) && (
          <div className="sl-topbar__titles">
            {title !== undefined && (
              <Heading level={1} size={isCompact ? 'section' : 'title'}>
                {title}
              </Heading>
            )}
            {subtitle !== undefined && !isCompact && (
              <Text variant="caption" tone="muted" truncate>
                {subtitle}
              </Text>
            )}
          </div>
        )}
      </div>
      {actions !== undefined && <div className="sl-topbar__actions">{actions}</div>}
    </header>
  );
});

TopBar.displayName = 'TopBar';

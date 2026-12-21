import {
  forwardRef,
  type DOMAttributes,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  Focusable,
  PreviewTrigger as AriaPreviewTrigger,
  type PopoverProps as AriaPopoverProps,
} from 'react-aria-components';
import { cx } from '../lib/variants.js';
import { TopLayerPopover } from '../lib/TopLayerPopover.js';

export interface HoverCardProps extends Pick<
  HTMLAttributes<HTMLElement>,
  'id' | 'style' | 'className'
> {
  /**
   * A focusable element (link or button) with its own action. The card only previews; everything
   * in it must also be reachable by following the trigger.
   */
  readonly trigger: ReactElement;
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  /** Hover time before opening, in milliseconds. */
  readonly delay?: number;
  readonly closeDelay?: number;
  readonly placement?: AriaPopoverProps['placement'];
  readonly offset?: number;
  readonly disabled?: boolean;
  readonly children: ReactNode;
}

/**
 * Rich, non-modal preview that opens on hover, keyboard focus or long-press of its trigger.
 * Unlike Tooltip it may hold interactive content.
 */
export const HoverCard = forwardRef<HTMLElement, HoverCardProps>(function HoverCard(
  {
    trigger,
    open,
    defaultOpen,
    onOpenChange,
    delay = 500,
    closeDelay = 200,
    placement = 'bottom start',
    offset = 8,
    disabled,
    className,
    id,
    style,
    children,
  },
  ref,
) {
  return (
    <AriaPreviewTrigger
      delay={delay}
      closeDelay={closeDelay}
      {...(open !== undefined ? { isOpen: open } : {})}
      {...(defaultOpen !== undefined ? { defaultOpen } : {})}
      {...(onOpenChange !== undefined ? { onOpenChange } : {})}
      {...(disabled !== undefined ? { isDisabled: disabled } : {})}
    >
      <Focusable>{trigger as ReactElement<DOMAttributes<Element>, string>}</Focusable>
      <TopLayerPopover
        ref={ref}
        placement={placement}
        offset={offset}
        className={cx('sl-popover', 'sl-hover-card', className)}
        {...(id !== undefined ? { id } : {})}
        {...(style !== undefined ? { style } : {})}
      >
        {children}
      </TopLayerPopover>
    </AriaPreviewTrigger>
  );
});

HoverCard.displayName = 'HoverCard';

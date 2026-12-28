import {
  cloneElement,
  forwardRef,
  useId,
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
  /** Controlled open state. Leave it out to let the card manage itself. */
  readonly open?: boolean;
  /** Opens on first render when the card is uncontrolled. */
  readonly defaultOpen?: boolean;
  /** Called when the card opens or closes. */
  readonly onOpenChange?: (open: boolean) => void;
  /** Hover time before opening, in milliseconds. */
  readonly delay?: number;
  /** Time before it closes after the pointer leaves, in milliseconds. */
  readonly closeDelay?: number;
  /** Where it sits next to the trigger. `start` and `end` follow the text direction. */
  readonly placement?: AriaPopoverProps['placement'];
  /** Gap between the trigger and the card, in pixels. */
  readonly offset?: number;
  /** Stops the card from opening. */
  readonly disabled?: boolean;
  /**
   * Accessible name for the card. By default the card is named by its trigger
   * (the trigger gets an id if it has none).
   */
  readonly 'aria-label'?: string;
  /** id of an element that names the card, used instead of the trigger. */
  readonly 'aria-labelledby'?: string;
  /** Card content: a title, a line or two of facts and at most one link. */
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
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
  },
  ref,
) {
  const generatedId = useId();
  const triggerProps = trigger.props as { id?: string };
  const triggerId = triggerProps.id ?? `sl-hover-card-trigger-${generatedId}`;
  const namedTrigger =
    triggerProps.id === undefined ? cloneElement(trigger, { id: triggerId } as object) : trigger;
  const labelProps =
    ariaLabel !== undefined
      ? { 'aria-label': ariaLabel }
      : { 'aria-labelledby': ariaLabelledBy ?? triggerId };
  return (
    <AriaPreviewTrigger
      delay={delay}
      closeDelay={closeDelay}
      {...(open !== undefined ? { isOpen: open } : {})}
      {...(defaultOpen !== undefined ? { defaultOpen } : {})}
      {...(onOpenChange !== undefined ? { onOpenChange } : {})}
      {...(disabled !== undefined ? { isDisabled: disabled } : {})}
    >
      <Focusable>{namedTrigger as ReactElement<DOMAttributes<Element>, string>}</Focusable>
      <TopLayerPopover
        ref={ref}
        placement={placement}
        offset={offset}
        className={cx('sl-popover', 'sl-hover-card', className)}
        {...(id !== undefined ? { id } : {})}
        {...(style !== undefined ? { style } : {})}
        {...labelProps}
      >
        {children}
      </TopLayerPopover>
    </AriaPreviewTrigger>
  );
});

HoverCard.displayName = 'HoverCard';

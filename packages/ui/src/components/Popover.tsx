import { type DOMAttributes, type ReactElement, type ReactNode } from 'react';
import {
  Dialog as AriaDialog,
  DialogTrigger as AriaDialogTrigger,
  Pressable,
  type PopoverProps as AriaPopoverProps,
} from 'react-aria-components';
import { cx } from '../lib/variants.js';
import { TopLayerPopover } from '../lib/TopLayerPopover.js';

export interface PopoverProps {
  /** The element that opens the popover when pressed, usually a Button. */
  readonly trigger: ReactElement;
  /** Controlled open state. Leave it out to let the popover manage itself. */
  readonly open?: boolean;
  /** Opens on first render when the popover is uncontrolled. */
  readonly defaultOpen?: boolean;
  /** Called when the popover opens or closes. */
  readonly onOpenChange?: (open: boolean) => void;
  /** Where it sits next to the trigger. `start` and `end` follow the text direction. */
  readonly placement?: AriaPopoverProps['placement'];
  /** Gap between the trigger and the popover, in pixels. */
  readonly offset?: number;
  /** Class for the popover box. */
  readonly className?: string;
  /** Content, or a function that gets `close` so a button inside can close the popover. */
  readonly children: ReactNode | ((props: { close: () => void }) => ReactNode);
}

export function Popover({
  trigger,
  open,
  defaultOpen,
  onOpenChange,
  placement = 'bottom start',
  offset = 8,
  className,
  children,
}: PopoverProps) {
  return (
    <AriaDialogTrigger
      {...(open !== undefined ? { isOpen: open } : {})}
      {...(defaultOpen !== undefined ? { defaultOpen } : {})}
      {...(onOpenChange !== undefined ? { onOpenChange } : {})}
    >
      <Pressable>{trigger as ReactElement<DOMAttributes<Element>, string>}</Pressable>
      <TopLayerPopover
        placement={placement}
        offset={offset}
        className={cx('sl-popover', className)}
      >
        <AriaDialog className="sl-dialog">
          {({ close }) => (typeof children === 'function' ? children({ close }) : children)}
        </AriaDialog>
      </TopLayerPopover>
    </AriaDialogTrigger>
  );
}

Popover.displayName = 'Popover';

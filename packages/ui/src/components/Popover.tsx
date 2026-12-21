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
  readonly trigger: ReactElement;
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly placement?: AriaPopoverProps['placement'];
  readonly offset?: number;
  readonly className?: string;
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

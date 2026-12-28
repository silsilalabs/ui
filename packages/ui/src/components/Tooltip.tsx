import { type DOMAttributes, type ReactElement, type ReactNode } from 'react';
import {
  Focusable,
  Tooltip as AriaTooltip,
  TooltipTrigger as AriaTooltipTrigger,
  type TooltipProps as AriaTooltipProps,
} from 'react-aria-components';
import { cx } from '../lib/variants.js';

export interface TooltipProps {
  /** Short text shown in the tooltip. */
  readonly content: ReactNode;
  /** Side of the trigger to show on. */
  readonly placement?: AriaTooltipProps['placement'];
  /** Hover time before it opens, in milliseconds. */
  readonly delay?: number;
  /** Time before it closes after the pointer leaves, in milliseconds. */
  readonly closeDelay?: number;
  /** Class for the tooltip box. */
  readonly className?: string;
  /** The focusable element the tooltip is about, such as an IconButton. */
  readonly children: ReactElement;
}

export function Tooltip({
  content,
  placement = 'top',
  delay = 400,
  closeDelay = 150,
  className,
  children,
}: TooltipProps) {
  return (
    <AriaTooltipTrigger delay={delay} closeDelay={closeDelay}>
      <Focusable>{children as ReactElement<DOMAttributes<Element>, string>}</Focusable>
      <AriaTooltip placement={placement} offset={6} className={cx('sl-tooltip', className)}>
        {content}
      </AriaTooltip>
    </AriaTooltipTrigger>
  );
}

Tooltip.displayName = 'Tooltip';

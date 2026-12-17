import { type DOMAttributes, type ReactElement, type ReactNode } from 'react';
import {
  Focusable,
  Tooltip as AriaTooltip,
  TooltipTrigger as AriaTooltipTrigger,
  type TooltipProps as AriaTooltipProps,
} from 'react-aria-components';
import { cx } from '../lib/variants.js';

export interface TooltipProps {
  readonly content: ReactNode;
  readonly placement?: AriaTooltipProps['placement'];
  readonly delay?: number;
  readonly closeDelay?: number;
  readonly className?: string;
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

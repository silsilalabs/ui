import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { X } from 'lucide-react';
import {
  Dialog as AriaDialog,
  Heading as AriaHeading,
  OverlayArrow as AriaOverlayArrow,
} from 'react-aria-components';
import { useMessages } from '../foundations/MessagesContext.js';
import { TopLayerPopover } from '../lib/TopLayerPopover.js';
import { cx } from '../lib/variants.js';
import { Button } from './Button.js';
import { IconButton } from './IconButton.js';

export interface TourStep {
  /** Unique id for the step. */
  readonly id: string;
  /** The element the step points at: a ref, or a CSS selector such as `#add-button`. */
  readonly target: RefObject<Element | null> | string;
  /** Heading of the tip. It also names the tip for screen readers. */
  readonly title: ReactNode;
  /** Short text under the title. */
  readonly body?: ReactNode;
  /** Side of the target to show on. Defaults to `bottom`. */
  readonly placement?: 'top' | 'bottom' | 'start' | 'end';
}

export interface TourProps {
  /** Steps in order. A step whose target is not on the page is skipped. */
  readonly steps: readonly TourStep[];
  /** Whether the tour is showing. */
  readonly open: boolean;
  /** Called with `false` when the tour closes: Skip, Done or Escape. */
  readonly onOpenChange: (open: boolean) => void;
  /** Step shown first when opened. Defaults to 0. */
  readonly startAt?: number;
  /** Called when people finish the last step (not when they skip). */
  readonly onFinish?: () => void;
  /** Called with the step's index each time a step shows. */
  readonly onStepChange?: (index: number) => void;
  /** Class for the tip box. */
  readonly className?: string;
}

const resolve = (target: TourStep['target']): Element | null => {
  if (typeof target !== 'string') return target.current;
  return typeof document === 'undefined' ? null : document.querySelector(target);
};

/**
 * Product tour: a short series of tips that point at parts of the page, with Back,
 * Next and Skip. Keep it to three or four steps that each show something people can
 * do now. Steps whose target is missing are skipped.
 */
export function Tour({
  steps,
  open,
  onOpenChange,
  startAt = 0,
  onFinish,
  onStepChange,
  className,
}: TourProps) {
  const { t } = useMessages();
  const [index, setIndex] = useState(startAt);
  const targetRef = useRef<Element | null>(null);
  const [target, setTarget] = useState<Element | null>(null);

  useEffect(() => {
    if (open) setIndex(startAt);
  }, [open, startAt]);

  const step = steps[index];

  useEffect(() => {
    if (!open || !step) return;
    const element = resolve(step.target);
    if (!element) {
      // Skip a step whose target is not on the page.
      if (index < steps.length - 1) setIndex(index + 1);
      else onOpenChange(false);
      return;
    }
    targetRef.current = element;
    setTarget(element);
    element.setAttribute('data-sl-tour-target', '');
    element.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    onStepChange?.(index);
    return () => element.removeAttribute('data-sl-tour-target');
  }, [open, step, index, steps.length, onOpenChange, onStepChange]);

  if (!open || !step || !target) return null;

  const last = index === steps.length - 1;
  const next = () => {
    if (last) {
      onFinish?.();
      onOpenChange(false);
    } else {
      setIndex(index + 1);
    }
  };
  const placement = step.placement ?? 'bottom';

  return (
    <TopLayerPopover
      triggerRef={targetRef}
      isOpen
      onOpenChange={(isOpen) => {
        if (!isOpen) onOpenChange(false);
      }}
      placement={placement}
      offset={12}
      className={cx('sl-popover', 'sl-tour', className)}
    >
      <AriaOverlayArrow className="sl-tour__arrow">
        <svg width={12} height={12} viewBox="0 0 12 12" aria-hidden="true">
          <path d="M0 0 L6 6 L12 0" />
        </svg>
      </AriaOverlayArrow>
      <AriaDialog className="sl-tour__dialog">
        <div className="sl-tour__header">
          <span className="sl-tour__progress">
            {t('step.progress', { current: index + 1, total: steps.length })}
          </span>
          <IconButton
            icon={X}
            label={t('tour.skip')}
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
          />
        </div>
        <AriaHeading slot="title" className="sl-tour__title">
          {step.title}
        </AriaHeading>
        {step.body !== undefined && <div className="sl-tour__body">{step.body}</div>}
        <div className="sl-tour__actions">
          {index > 0 && (
            <Button variant="ghost" size="sm" onClick={() => setIndex(index - 1)}>
              {t('action.back')}
            </Button>
          )}
          <Button size="sm" onClick={next} autoFocus>
            {last ? t('tour.done') : t('tour.next')}
          </Button>
        </div>
      </AriaDialog>
    </TopLayerPopover>
  );
}

Tour.displayName = 'Tour';

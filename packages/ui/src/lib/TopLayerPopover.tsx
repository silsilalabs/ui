import { forwardRef } from 'react';
import {
  Popover as AriaPopover,
  PopoverContext,
  useSlottedContext,
  type PopoverProps,
} from 'react-aria-components';

const PORTAL_ROOT_ATTR = 'data-sl-portal-root';

/**
 * Returns a portal root inside the nearest open native <dialog> around a trigger.
 *
 * A modal <dialog> (showModal()) sits in the browser's top layer and makes the rest
 * of the page inert, so a popover portalled to <body> renders behind it and ignores
 * clicks. Portalling into the dialog fixes that; the root is fixed to the viewport so
 * the popover is not clipped by the dialog's overflow.
 */
export function findTopLayerContainer(trigger: Element | null | undefined): Element | undefined {
  const dialog = trigger?.closest('dialog[open]');
  if (!dialog) return undefined;
  let root = Array.from(dialog.children).find((child) => child.hasAttribute(PORTAL_ROOT_ATTR));
  if (!root) {
    root = dialog.ownerDocument.createElement('div');
    root.setAttribute(PORTAL_ROOT_ATTR, '');
    root.className = 'sl-portal-root';
    dialog.appendChild(root);
  }
  return root;
}

/** react-aria Popover that follows its trigger into an open native <dialog>. */
export const TopLayerPopover = forwardRef<HTMLElement, PopoverProps>(
  function TopLayerPopover(props, ref) {
    const ctx = useSlottedContext(PopoverContext);
    // The popover only renders while open, after its trigger has mounted.
    const trigger = (props.triggerRef ?? ctx?.triggerRef)?.current;
    const container = props.UNSTABLE_portalContainer ?? findTopLayerContainer(trigger);
    return (
      <AriaPopover
        ref={ref}
        {...props}
        {...(container !== undefined ? { UNSTABLE_portalContainer: container } : {})}
      />
    );
  },
);

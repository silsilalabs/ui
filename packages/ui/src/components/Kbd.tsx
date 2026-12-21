import { forwardRef, Fragment, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../lib/variants.js';

export interface KbdProps extends HTMLAttributes<HTMLElement> {
  /** Keys of a shortcut, such as `['Ctrl', 'K']`. Rendered as nested `<kbd>` elements. */
  readonly keys?: readonly string[];
  /** A single key, when `keys` is not given. */
  readonly children?: ReactNode;
}

/** Keyboard key or shortcut. Shortcuts read left to right in every locale. */
export const Kbd = forwardRef<HTMLElement, KbdProps>(function Kbd(
  { keys, children, className, ...rest },
  ref,
) {
  if (keys && keys.length > 0) {
    return (
      <kbd ref={ref} dir="ltr" className={cx('sl-kbd-group', className)} {...rest}>
        {keys.map((key, index) => (
          <Fragment key={`${key}-${index}`}>
            {index > 0 && <span className="sl-kbd-group__plus">+</span>}
            <kbd className="sl-kbd">{key}</kbd>
          </Fragment>
        ))}
      </kbd>
    );
  }
  return (
    <kbd ref={ref} dir="ltr" className={cx('sl-kbd', className)} {...rest}>
      {children}
    </kbd>
  );
});

Kbd.displayName = 'Kbd';

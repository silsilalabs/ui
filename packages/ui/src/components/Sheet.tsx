import { forwardRef, useId, type ReactNode } from 'react';
import { X } from 'lucide-react';
import {
  Dialog as AriaDialog,
  Heading as AriaHeading,
  Modal as AriaModal,
  ModalOverlay as AriaModalOverlay,
} from 'react-aria-components';
import { useMessages } from '../foundations/MessagesContext.js';
import { Text } from '../foundations/Text.js';
import { cx } from '../lib/variants.js';
import { IconButton } from './IconButton.js';

export interface SheetProps {
  /** Whether the sheet is shown. The sheet is always controlled. */
  readonly open: boolean;
  /** Called with `false` when people close it with the close button, Escape or a click outside. */
  readonly onOpenChange: (open: boolean) => void;
  /** Heading at the top. It also names the sheet for screen readers. */
  readonly title?: ReactNode;
  /** Short muted line under the title. */
  readonly description?: ReactNode;
  /** Width on wider screens: `sm` 22rem, `md` 26rem, `lg` 34rem. Phones always get full width. */
  readonly size?: 'sm' | 'md' | 'lg';
  /** Shows the close button and lets Escape and a click outside close the sheet. */
  readonly dismissable?: boolean;
  /** Actions at the bottom, such as Apply. They stay in view while the body scrolls. */
  readonly footer?: ReactNode;
  /** Class for the sheet panel. */
  readonly className?: string;
  /** id of the dialog element, e.g. for a trigger's aria-controls. */
  readonly id?: string;
  /** Body content. It scrolls when it is taller than the sheet. */
  readonly children: ReactNode;
}

/** Responsive sheet: bottom sheet on phone (<640px), side drawer on desktop. */
export const Sheet = forwardRef<HTMLDivElement, SheetProps>(function Sheet(
  {
    open,
    onOpenChange,
    title,
    description,
    size = 'md',
    dismissable = true,
    footer,
    className,
    id,
    children,
  },
  ref,
) {
  const { t } = useMessages();
  const descriptionId = useId();
  const hasDescription = description !== undefined && description !== null && description !== false;

  return (
    <AriaModalOverlay
      isOpen={open}
      onOpenChange={onOpenChange}
      isDismissable={dismissable}
      isKeyboardDismissDisabled={!dismissable}
      className="sl-sheet-overlay"
    >
      <AriaModal
        ref={ref}
        className={cx(
          'sl-sheet',
          size === 'sm' && 'sl-sheet--sm',
          size === 'lg' && 'sl-sheet--lg',
          className,
        )}
      >
        <span className="sl-sheet__handle" aria-hidden="true" />
        <AriaDialog
          {...(id !== undefined ? { id } : {})}
          className="sl-dialog"
          {...(hasDescription ? { 'aria-describedby': descriptionId } : {})}
        >
          {({ close }) => (
            <>
              {(title !== undefined || hasDescription || dismissable) && (
                <div className="sl-dialog__header">
                  <div className="sl-dialog__titles">
                    {title !== undefined && (
                      <AriaHeading slot="title" className="sl-heading sl-heading--section">
                        {title}
                      </AriaHeading>
                    )}
                    {hasDescription && (
                      <Text id={descriptionId} variant="label" tone="muted">
                        {description}
                      </Text>
                    )}
                  </div>
                  {dismissable && (
                    <IconButton
                      icon={X}
                      label={t('action.close')}
                      variant="text"
                      size="sm"
                      onClick={close}
                    />
                  )}
                </div>
              )}
              <div className="sl-dialog__body">{children}</div>
              {footer !== undefined && <div className="sl-dialog__footer">{footer}</div>}
            </>
          )}
        </AriaDialog>
      </AriaModal>
    </AriaModalOverlay>
  );
});

Sheet.displayName = 'Sheet';

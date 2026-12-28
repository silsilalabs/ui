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

export interface DialogProps {
  /** Whether the dialog is shown. The dialog is always controlled. */
  readonly open: boolean;
  /** Called with `false` when people close it with the close button, Escape or a click outside. */
  readonly onOpenChange: (open: boolean) => void;
  /** Heading at the top. It also names the dialog for screen readers. */
  readonly title?: ReactNode;
  /** Short muted line under the title. */
  readonly description?: ReactNode;
  /** Largest width on wider screens: `sm` 26rem, `md` 32rem, `lg` 44rem. */
  readonly size?: 'sm' | 'md' | 'lg';
  /** Use `alertdialog` for an urgent question that needs an answer. */
  readonly role?: 'dialog' | 'alertdialog';
  /** Shows the close button and lets Escape and a click outside close the dialog. */
  readonly dismissable?: boolean;
  /** Keeps dialog centered instead of full-screen on phone (used by ConfirmDialog). */
  readonly compactOnPhone?: boolean;
  /** Actions at the bottom, such as Cancel and Save. They stay in view while the body scrolls. */
  readonly footer?: ReactNode;
  /** Class for the modal box. */
  readonly className?: string;
  /** id of the dialog element, e.g. for a trigger's aria-controls. */
  readonly id?: string;
  /** Body content. It scrolls when it is taller than the dialog. */
  readonly children: ReactNode;
}

export const Dialog = forwardRef<HTMLDivElement, DialogProps>(function Dialog(
  {
    open,
    onOpenChange,
    title,
    description,
    size = 'md',
    role = 'dialog',
    dismissable = true,
    compactOnPhone = false,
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
      className={cx('sl-modal-overlay', compactOnPhone && 'sl-modal-overlay--compact')}
    >
      <AriaModal
        ref={ref}
        className={cx(
          'sl-modal',
          size === 'sm' && 'sl-modal--sm',
          size === 'lg' && 'sl-modal--lg',
          compactOnPhone && 'sl-modal--compact',
          className,
        )}
      >
        <AriaDialog
          {...(id !== undefined ? { id } : {})}
          role={role}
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

Dialog.displayName = 'Dialog';

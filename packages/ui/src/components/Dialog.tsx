import { forwardRef, type ReactNode } from 'react';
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
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly title?: ReactNode;
  readonly description?: ReactNode;
  readonly size?: 'sm' | 'md' | 'lg';
  readonly role?: 'dialog' | 'alertdialog';
  readonly dismissable?: boolean;
  /** Keeps dialog centered instead of full-screen on phone (used by ConfirmDialog). */
  readonly compactOnPhone?: boolean;
  readonly footer?: ReactNode;
  readonly className?: string;
  /** id of the dialog element, e.g. for a trigger's aria-controls. */
  readonly id?: string;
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
        <AriaDialog {...(id !== undefined ? { id } : {})} role={role} className="sl-dialog">
          {({ close }) => (
            <>
              {(title !== undefined || dismissable) && (
                <div className="sl-dialog__header">
                  <div className="sl-dialog__titles">
                    {title !== undefined && (
                      <AriaHeading slot="title" className="sl-heading sl-heading--section">
                        {title}
                      </AriaHeading>
                    )}
                    {description !== undefined && (
                      <Text variant="label" tone="muted">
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

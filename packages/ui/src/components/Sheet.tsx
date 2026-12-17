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

export interface SheetProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly title?: ReactNode;
  readonly description?: ReactNode;
  readonly size?: 'sm' | 'md' | 'lg';
  readonly dismissable?: boolean;
  readonly footer?: ReactNode;
  readonly className?: string;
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
        <AriaDialog className="sl-dialog">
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

Sheet.displayName = 'Sheet';

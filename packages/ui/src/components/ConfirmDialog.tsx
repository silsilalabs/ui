import { type ReactNode, useEffect, useRef } from 'react';
import { useMessages } from '../foundations/MessagesContext.js';
import { Text } from '../foundations/Text.js';
import { Button } from './Button.js';
import { Dialog } from './Dialog.js';

export type ConfirmPreset = 'delete' | 'discard' | 'sign-out';

export interface ConfirmDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly preset?: ConfirmPreset;
  readonly title?: ReactNode;
  readonly description?: ReactNode;
  readonly confirmLabel?: string;
  readonly cancelLabel?: string;
  readonly tone?: 'danger' | 'default';
  readonly loading?: boolean;
  readonly onConfirm: () => void | Promise<void>;
}

const PRESET_KEYS = {
  delete: {
    title: 'confirm.delete.title',
    body: 'confirm.delete.body',
    confirm: 'confirm.delete.confirm',
    tone: 'danger',
  },
  discard: {
    title: 'confirm.discard.title',
    body: 'confirm.discard.body',
    confirm: 'confirm.discard.confirm',
    tone: 'danger',
  },
  'sign-out': {
    title: 'confirm.signOut.title',
    body: 'confirm.signOut.body',
    confirm: 'confirm.signOut.confirm',
    tone: 'default',
  },
} as const;

export function ConfirmDialog({
  open,
  onOpenChange,
  preset = 'delete',
  title,
  description,
  confirmLabel,
  cancelLabel,
  tone,
  loading = false,
  onConfirm,
}: ConfirmDialogProps) {
  const { t } = useMessages();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const defaults = PRESET_KEYS[preset];
  const effectiveTone = tone ?? defaults.tone;

  useEffect(() => {
    if (open && effectiveTone === 'danger') {
      cancelRef.current?.focus();
    }
  }, [open, effectiveTone]);

  async function handleConfirm() {
    await onConfirm();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!loading) onOpenChange(next);
      }}
      role="alertdialog"
      size="sm"
      compactOnPhone
      dismissable={!loading}
      title={title ?? t(defaults.title)}
      footer={
        <>
          <Button
            ref={cancelRef}
            variant="ghost"
            disabled={loading}
            onClick={() => onOpenChange(false)}
          >
            {cancelLabel ?? t('action.cancel')}
          </Button>
          <Button
            variant={effectiveTone === 'danger' ? 'danger' : 'primary'}
            loading={loading}
            onClick={() => void handleConfirm()}
          >
            {confirmLabel ?? t(defaults.confirm)}
          </Button>
        </>
      }
    >
      <Text variant="body" tone="muted">
        {description ?? t(defaults.body)}
      </Text>
    </Dialog>
  );
}

ConfirmDialog.displayName = 'ConfirmDialog';

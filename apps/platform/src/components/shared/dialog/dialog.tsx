import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { AlertDialogShell } from '@platform/components/shared/alert-dialog-shell';
import type { ComponentProps, ReactNode } from 'react';

type TDialogPopup = {
  isWide?: boolean;
  initialFocus?: ComponentProps<typeof BaseDialog.Popup>['initialFocus'];
};

type TDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  isPending?: boolean;
  heading: { title: ReactNode; description?: ReactNode };
  popup?: TDialogPopup;
  footer: ReactNode;
  children: ReactNode;
};

export const Dialog = ({
  isOpen,
  onOpenChange,
  isPending = false,
  heading: { title, description },
  popup: { isWide = false, initialFocus } = {},
  footer,
  children,
}: TDialogProps) => {
  const changeOpen = (nextIsOpen: boolean) => {
    if (!nextIsOpen && isPending) return;
    onOpenChange(nextIsOpen);
  };

  return (
    <BaseDialog.Root open={isOpen} onOpenChange={changeOpen}>
      <AlertDialogShell
        title={title}
        description={description}
        isWide={isWide}
        initialFocus={initialFocus}
        actions={footer}
      >
        {children}
      </AlertDialogShell>
    </BaseDialog.Root>
  );
};

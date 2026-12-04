import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import {
  AlertDialogShell,
  type TAlertDialogShellPopup,
} from '@platform/components/shared/alert-dialog-shell';
import type { ComponentProps, ReactNode } from 'react';

export type TDialogFinalFocus = ComponentProps<
  typeof BaseDialog.Popup
>['finalFocus'];

type TDialogHeading = {
  title: ReactNode;
  description?: ReactNode;
  closeLabel?: string;
};

type TDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  isPending?: boolean;
  heading: TDialogHeading;
  popup?: TAlertDialogShellPopup;
  footer: ReactNode;
  children: ReactNode;
};

export const Dialog = ({
  isOpen,
  onOpenChange,
  isPending = false,
  heading: { title, description, closeLabel },
  popup,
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
        popup={popup}
        close={
          closeLabel
            ? { label: closeLabel, onClose: () => changeOpen(false) }
            : undefined
        }
        actions={footer}
      >
        {children}
      </AlertDialogShell>
    </BaseDialog.Root>
  );
};

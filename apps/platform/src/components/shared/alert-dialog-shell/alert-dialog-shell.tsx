import { AlertDialog } from '@base-ui/react/alert-dialog';
import { headingVariants } from '@platform/components/shared/heading/heading-variants';
import { DIALOG_BACKDROP_TONE } from '@platform/constants/dialog-backdrop';
import { dialogBackdropVariants } from '@platform/utils/dialog-backdrop-variants/dialog-backdrop-variants';
import { isUndefined } from '@shinefold/utils/primitives';
import type { ComponentProps, ReactNode } from 'react';

import { alertDialogShellVariants } from './alert-dialog-shell-variants';

type TAlertDialogShellProps = {
  title: ReactNode;
  description?: ReactNode;
  actions: ReactNode;
  initialFocus?: ComponentProps<typeof AlertDialog.Popup>['initialFocus'];
  finalFocus?: ComponentProps<typeof AlertDialog.Popup>['finalFocus'];
  isWide?: boolean;
  children?: ReactNode;
};

export const AlertDialogShell = ({
  title,
  description,
  actions,
  initialFocus,
  finalFocus,
  isWide = false,
  children,
}: TAlertDialogShellProps) => {
  const {
    popup,
    description: descriptionSlot,
    body,
    actions: actionsSlot,
  } = alertDialogShellVariants({ isWide });

  return (
    <AlertDialog.Portal>
      <AlertDialog.Backdrop
        className={dialogBackdropVariants({ tone: DIALOG_BACKDROP_TONE.DIM })}
      />
      <AlertDialog.Popup
        className={popup()}
        initialFocus={initialFocus}
        finalFocus={finalFocus}
      >
        <AlertDialog.Title className={headingVariants({ size: 'cardTitle' })}>
          {title}
        </AlertDialog.Title>
        {!isUndefined(description) && (
          <AlertDialog.Description className={descriptionSlot()}>
            {description}
          </AlertDialog.Description>
        )}
        <div className={body()}>{children}</div>
        <div className={actionsSlot()}>{actions}</div>
      </AlertDialog.Popup>
    </AlertDialog.Portal>
  );
};

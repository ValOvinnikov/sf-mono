import { AlertDialog } from '@base-ui/react/alert-dialog';
import { headingVariants } from '@platform/components/shared/heading/heading-variants';
import { IconSoloButton } from '@platform/components/shared/icon-solo-button';
import { DIALOG_BACKDROP_TONE } from '@platform/constants/dialog-backdrop';
import { dialogBackdropVariants } from '@platform/utils/dialog-backdrop-variants/dialog-backdrop-variants';
import { ICONS } from '@shinefold/config';
import { isUndefined } from '@shinefold/utils/primitives';
import type { ComponentProps, ReactNode } from 'react';

import { alertDialogShellVariants } from './alert-dialog-shell-variants';

type TPopupProps = ComponentProps<typeof AlertDialog.Popup>;

export type TAlertDialogShellPopup = {
  isWide?: boolean;
  isPhoneSheet?: boolean;
  initialFocus?: TPopupProps['initialFocus'];
  finalFocus?: TPopupProps['finalFocus'];
};

type TAlertDialogShellClose = {
  label: string;
  onClose: () => void;
};

type TAlertDialogShellProps = {
  title: ReactNode;
  description?: ReactNode;
  actions: ReactNode;
  popup?: TAlertDialogShellPopup;
  close?: TAlertDialogShellClose;
  children?: ReactNode;
};

export const AlertDialogShell = ({
  title,
  description,
  actions,
  popup: {
    isWide = false,
    isPhoneSheet = false,
    initialFocus,
    finalFocus,
  } = {},
  close,
  children,
}: TAlertDialogShellProps) => {
  const slots = alertDialogShellVariants({
    isWide,
    isPhoneSheet,
    hasClose: Boolean(close),
    hasDescription: !isUndefined(description),
  });

  return (
    <AlertDialog.Portal>
      <AlertDialog.Backdrop
        className={dialogBackdropVariants({ tone: DIALOG_BACKDROP_TONE.DIM })}
      />
      <AlertDialog.Popup
        className={slots.popup()}
        initialFocus={initialFocus}
        finalFocus={finalFocus}
      >
        <AlertDialog.Title
          className={headingVariants({
            size: 'cardTitle',
            class: slots.title(),
          })}
        >
          {title}
        </AlertDialog.Title>
        {!isUndefined(description) && (
          <AlertDialog.Description className={slots.description()}>
            {description}
          </AlertDialog.Description>
        )}
        <div className={slots.body()}>{children}</div>
        <div className={slots.actions()}>{actions}</div>
        {close && (
          <IconSoloButton
            ariaLabel={close.label}
            tooltip={{ isEndAligned: true }}
            icon={ICONS.X}
            onClick={close.onClose}
            className={slots.close()}
          />
        )}
      </AlertDialog.Popup>
    </AlertDialog.Portal>
  );
};

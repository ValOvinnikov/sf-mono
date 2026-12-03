'use client';

import { Menu } from '@base-ui/react/menu';
import { DeleteMenuItem } from '@platform/components/features/content-editor/content-actions-menu/components/delete-menu-item/delete-menu-item';
import { ConfirmDialog } from '@platform/components/shared/confirm-dialog';
import { IconSoloControl } from '@platform/components/shared/icon-solo-control';
import {
  MENU_SIDE_OFFSET,
  menuSurfaceVariants,
} from '@platform/components/shared/menu-surface';
import {
  CONTENT_DOCUMENT_STATUS,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';
import { useToast } from '@platform/context/toast-provider';
import type { TContentTrashResult } from '@platform/server/content/content-trash-access';
import { settleAction } from '@platform/utils/settle-action/settle-action';
import { ICONS, isOutcomeSuccess } from '@shinefold/config';
import { errorResult, okResult } from '@shinefold/utils/result';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

type TContentDeletion = {
  title: string;
  status: TContentDocumentStatus;
  moveToTrash: () => Promise<TContentTrashResult>;
  onDeleted: () => void;
};

export type TContentActionsMenuProps = {
  label: string;
  deletion: TContentDeletion;
  children?: ReactNode;
};

export const ContentActionsMenu = ({
  label,
  deletion,
  children,
}: TContentActionsMenuProps) => {
  const t = useTranslations('contentTrash');
  const tTrash = useTranslations('contentEditor.trash');
  const toast = useToast();
  const { title, status, moveToTrash, onDeleted } = deletion;
  const { positioner, popup } = menuSurfaceVariants();

  const remove = async () =>
    isOutcomeSuccess(await settleAction(moveToTrash()))
      ? okResult()
      : errorResult(tTrash('deleteFailed'));

  return (
    <ConfirmDialog
      onConfirm={remove}
      onConfirmed={() => {
        toast.success({ message: tTrash('moved') });
        onDeleted();
      }}
    >
      <Menu.Root>
        <IconSoloControl
          ariaLabel={label}
          tooltip={label}
          icon={ICONS.MORE}
          isTooltipEndAligned={true}
          control={<Menu.Trigger />}
        />
        <Menu.Portal>
          <Menu.Positioner
            align="end"
            sideOffset={MENU_SIDE_OFFSET}
            className={positioner()}
          >
            <Menu.Popup aria-label={label} className={popup()}>
              {children}
              <DeleteMenuItem />
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
      <ConfirmDialog.Content
        title={t('deleteTitle', { title })}
        description={
          status === CONTENT_DOCUMENT_STATUS.DRAFT
            ? tTrash('restorable')
            : t('deleteDescription')
        }
        confirmButtonLabel={tTrash('deleteButton')}
        confirmingButtonLabel={tTrash('deleting')}
      />
    </ConfirmDialog>
  );
};

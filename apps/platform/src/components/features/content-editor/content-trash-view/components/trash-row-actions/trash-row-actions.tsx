'use client';

import { Button } from '@platform/components/shared/button';
import { ConfirmDialog } from '@platform/components/shared/confirm-dialog';
import { BUTTON_VARIANT } from '@platform/constants/button';
import {
  CONTENT_TRASH_HEADING_ID,
  type TContentTrashItemKind,
} from '@platform/constants/content-trash';
import { useToast } from '@platform/context/toast-provider';
import { deleteContentTrashItemForeverAction } from '@platform/server/content/delete-content-trash-item-forever-action';
import { restoreContentTrashItemAction } from '@platform/server/content/restore-content-trash-item-action';
import { settleAction } from '@platform/utils/settle-action/settle-action';
import { isOutcomeSuccess, SIZE } from '@shinefold/config';
import { errorResult, okResult } from '@shinefold/utils/result';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';

import { trashRowActionsVariants } from './trash-row-actions-variants';

export type TTrashRowActionsProps = {
  tenantId: string;
  itemKind: TContentTrashItemKind;
  itemId: string;
  title: string;
  canManage: boolean;
};

export const TrashRowActions = ({
  tenantId,
  itemKind,
  itemId,
  title,
  canManage,
}: TTrashRowActionsProps) => {
  const t = useTranslations('contentTrash');
  const tTrash = useTranslations('contentEditor.trash');
  const toast = useToast();
  const router = useRouter();
  const [isRestoring, startRestoring] = useTransition();

  const restore = () =>
    startRestoring(async () => {
      const result = await settleAction(
        restoreContentTrashItemAction(tenantId, itemKind, itemId),
      );
      if (!isOutcomeSuccess(result)) {
        toast.error({ message: t('restoreFailed') });
        return;
      }
      toast.success({ message: t('restoredToast') });
      router.refresh();
    });

  const deleteForever = async () =>
    isOutcomeSuccess(
      await settleAction(
        deleteContentTrashItemForeverAction(tenantId, itemKind, itemId),
      ),
    )
      ? okResult()
      : errorResult(tTrash('deleteFailed'));

  return (
    <span className={trashRowActionsVariants()}>
      <Button
        type="button"
        variant={BUTTON_VARIANT.SECONDARY}
        size={SIZE.XS}
        isPending={isRestoring}
        pendingLabel={t('restoring')}
        aria-label={t('restoreItem', { title })}
        onClick={restore}
      >
        {t('restore')}
      </Button>
      {canManage && (
        <ConfirmDialog
          onConfirm={deleteForever}
          onConfirmed={() => {
            toast.success({ message: t('deletedForeverToast') });
            router.refresh();
          }}
          returnFocusId={CONTENT_TRASH_HEADING_ID}
        >
          <ConfirmDialog.Trigger
            size={SIZE.XS}
            ariaLabel={t('deleteForeverItem', { title })}
          >
            {t('deleteForever')}
          </ConfirmDialog.Trigger>
          <ConfirmDialog.Content
            title={t('deleteForeverTitle', { title })}
            description={t('cannotUndo')}
            confirmButtonLabel={t('deleteForever')}
            confirmingButtonLabel={tTrash('deleting')}
          />
        </ConfirmDialog>
      )}
    </span>
  );
};

'use client';

import { ConfirmDialog } from '@platform/components/shared/confirm-dialog';
import {
  CONTENT_DOCUMENT_STATUS,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';
import { useToast } from '@platform/context/toast-provider';
import type { TContentTrashResult } from '@platform/server/content/content-trash-access';
import { settleAction } from '@platform/utils/settle-action/settle-action';
import { isOutcomeSuccess } from '@shinefold/config';
import { errorResult, okResult } from '@shinefold/utils/result';
import { useTranslations } from 'next-intl';
import type { JSX } from 'react';

export type TContentDeletion = {
  title: string;
  status: TContentDocumentStatus;
  moveToTrash: () => Promise<TContentTrashResult>;
  onDeleted: () => void;
};

type TDeleteConfirmDialogProps = {
  deletion: TContentDeletion;
  children: JSX.Element;
};

export const DeleteConfirmDialog = ({
  deletion: { title, status, moveToTrash, onDeleted },
  children,
}: TDeleteConfirmDialogProps) => {
  const t = useTranslations('contentTrash');
  const tTrash = useTranslations('contentEditor.trash');
  const toast = useToast();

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
      {children}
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

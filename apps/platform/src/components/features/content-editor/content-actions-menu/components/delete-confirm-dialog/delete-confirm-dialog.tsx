'use client';

import { DocumentInUseDialog } from '@platform/components/features/content-editor/document-in-use-dialog';
import { ConfirmDialog } from '@platform/components/shared/confirm-dialog';
import {
  CONTENT_DOCUMENT_STATUS,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';
import { DOCUMENT_IN_USE_ACTION } from '@platform/constants/content-revert';
import { useToast } from '@platform/context/toast-provider';
import type { TContentTrashResult } from '@platform/server/content/content-trash-access';
import type { TDocumentInUsePlace } from '@platform/server/content/document-in-use/document-in-use-places';
import { isDocumentInUseRefusal } from '@platform/utils/document-in-use-refusal/document-in-use-refusal';
import { settleAction } from '@platform/utils/settle-action/settle-action';
import { isOutcomeSuccess } from '@shinefold/config';
import { errorResult, okResult } from '@shinefold/utils/result';
import { useTranslations } from 'next-intl';
import { type JSX, useState } from 'react';

export type TContentDeletion = {
  title: string;
  status: TContentDocumentStatus;
  lockedReason?: string;
  moveToTrash: () => Promise<TContentTrashResult>;
  onDeleted: () => void;
};

type TDeleteConfirmDialogProps = {
  deletion: TContentDeletion;
  returnFocusId: string;
  children: JSX.Element;
};

export const DeleteConfirmDialog = ({
  deletion: { title, status, moveToTrash, onDeleted },
  returnFocusId,
  children,
}: TDeleteConfirmDialogProps) => {
  const t = useTranslations('contentTrash');
  const tTrash = useTranslations('contentEditor.trash');
  const toast = useToast();
  const [places, setPlaces] = useState<readonly TDocumentInUsePlace[]>([]);

  const remove = async () => {
    const result = await settleAction(moveToTrash());

    if (isOutcomeSuccess(result)) {
      toast.success({ message: tTrash('moved') });
      onDeleted();
      return okResult();
    }

    if (isDocumentInUseRefusal(result)) {
      setPlaces(result.places);
      return okResult();
    }

    return errorResult(tTrash('deleteFailed'));
  };

  return (
    <>
      <ConfirmDialog onConfirm={remove}>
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
      <DocumentInUseDialog
        title={title}
        action={DOCUMENT_IN_USE_ACTION.DELETE}
        places={places}
        returnFocusId={returnFocusId}
        onClose={() => setPlaces([])}
      />
    </>
  );
};

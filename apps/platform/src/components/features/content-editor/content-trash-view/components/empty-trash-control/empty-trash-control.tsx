'use client';

import { ConfirmDialog } from '@platform/components/shared/confirm-dialog';
import { CONTENT_TRASH_HEADING_ID } from '@platform/constants/content-trash';
import { useToast } from '@platform/context/toast-provider';
import { emptyContentTrashAction } from '@platform/server/content/empty-content-trash-action';
import { settleAction } from '@platform/utils/settle-action/settle-action';
import { ICONS, isOutcomeSuccess, SIZE } from '@shinefold/config';
import { errorResult, okResult } from '@shinefold/utils/result';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';

export type TEmptyTrashControlProps = {
  tenantId: string;
  count: number;
};

export const EmptyTrashControl = ({
  tenantId,
  count,
}: TEmptyTrashControlProps) => {
  const t = useTranslations('contentTrash');
  const tTrash = useTranslations('contentEditor.trash');
  const toast = useToast();
  const router = useRouter();

  const empty = async () =>
    isOutcomeSuccess(await settleAction(emptyContentTrashAction(tenantId)))
      ? okResult()
      : errorResult(tTrash('deleteFailed'));

  return (
    <ConfirmDialog
      onConfirm={empty}
      onConfirmed={() => {
        toast.success({ message: t('emptiedToast') });
        router.refresh();
      }}
      returnFocusId={CONTENT_TRASH_HEADING_ID}
    >
      <ConfirmDialog.Trigger size={SIZE.XS} icon={ICONS.TRASH}>
        {t('emptyTrash')}
      </ConfirmDialog.Trigger>
      <ConfirmDialog.Content
        title={t('emptyTitle', { count })}
        description={t('cannotUndo')}
        confirmButtonLabel={t('emptyTrash')}
        confirmingButtonLabel={t('emptying')}
      />
    </ConfirmDialog>
  );
};

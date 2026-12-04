'use client';

import { useMediaReplaceContext } from '@platform/components/features/content-editor/media/media-detail-panel/media-replace-provider';
import { ConfirmDialog } from '@platform/components/shared/confirm-dialog';
import { MEDIA_TRASH_REFUSAL } from '@platform/constants/media';
import { useToast } from '@platform/context/toast-provider';
import { useRouter } from '@platform/i18n/navigation';
import type { TMediaImageUse } from '@platform/server/content/media/media-library-shapes';
import { moveAssetToTrashAction } from '@platform/server/content/media/move-asset-to-trash-action';
import { settleAction } from '@platform/utils/settle-action/settle-action';
import {
  isOutcomeRefused,
  isOutcomeSuccess,
  type TMaybeUndefined,
} from '@shinefold/config';
import { hasLength } from '@shinefold/utils/primitives';
import { okResult } from '@shinefold/utils/result';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';

export type TDeleteActionProps = {
  tenantId: string;
  assetId: string;
  filename: string;
  uses: TMaybeUndefined<TMediaImageUse[]>;
  gridHref: string;
};

export const DeleteAction = ({
  tenantId,
  assetId,
  filename,
  uses,
  gridHref,
}: TDeleteActionProps) => {
  const t = useTranslations('contentEditor.media');
  const tTrash = useTranslations('contentEditor.trash');
  const toast = useToast();
  const router = useRouter();
  const { isReplacing } = useMediaReplaceContext();
  const settle = useRef<TMaybeUndefined<() => void>>(undefined);

  const describeDisabled = () => {
    if (isReplacing) return t('replaceInProgress');
    if (!uses) return t('usesUnavailable');
    return hasLength(uses) ? t('inUse', { count: uses.length }) : undefined;
  };

  const onConfirm = async () => {
    const result = await settleAction(
      moveAssetToTrashAction(tenantId, assetId),
    );
    if (isOutcomeSuccess(result)) {
      settle.current = () => {
        toast.success({ message: tTrash('moved') });
        router.push(gridHref);
      };
      return okResult();
    }
    const isInUse =
      isOutcomeRefused(result) && result.reason === MEDIA_TRASH_REFUSAL.IN_USE;
    settle.current = () => {
      toast.error({
        message: isInUse ? t('inUse', result.values) : tTrash('deleteFailed'),
      });
      router.refresh();
    };
    return okResult();
  };

  return (
    <ConfirmDialog onConfirm={onConfirm} onConfirmed={() => settle.current?.()}>
      <ConfirmDialog.Trigger disabledReason={describeDisabled()}>
        {tTrash('deleteButton')}
      </ConfirmDialog.Trigger>
      <ConfirmDialog.Content
        title={t('deleteTitle', { filename })}
        description={tTrash('restorable')}
        confirmButtonLabel={tTrash('deleteButton')}
        confirmingButtonLabel={tTrash('deleting')}
      />
    </ConfirmDialog>
  );
};

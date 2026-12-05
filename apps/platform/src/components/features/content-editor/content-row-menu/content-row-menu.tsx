'use client';

import { ContentActionsMenu } from '@platform/components/features/content-editor/content-actions-menu';
import type { TContentDocumentStatus } from '@platform/constants/content-editor';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { useCanTakeContentAction } from '@platform/context/content-viewer-provider';
import { useRouter } from '@platform/i18n/navigation';
import { duplicateContentDocumentAction } from '@platform/server/content/duplicate-content-document-action';
import { moveContentDocumentToTrashAction } from '@platform/server/content/move-content-document-to-trash-action';
import type { TContentListTarget } from '@platform/utils/content-list-query/content-list-query';
import type { IWithChildren } from '@shinefold/config/react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

export type TContentRowDocument = {
  id: string;
  type: string;
  title: string;
  status: TContentDocumentStatus;
};

export type TContentRowMenuProps = Partial<IWithChildren> & {
  target: TContentListTarget;
  document: TContentRowDocument;
  leading?: ReactNode;
  deleteLockedReason?: string;
};

export const ContentRowMenu = ({
  target,
  document: { id, type, title, status },
  leading,
  deleteLockedReason,
  children,
}: TContentRowMenuProps) => {
  const { tenantId, section, listPath } = target;
  const t = useTranslations('contentList');
  const router = useRouter();
  const can = useCanTakeContentAction();
  const canDuplicate = can(type, CONTENT_ACTION.DUPLICATE);
  const canMoveToTrash = can(type, CONTENT_ACTION.MOVE_TO_TRASH);

  if (!canDuplicate && !canMoveToTrash && !children && !leading) return null;

  return (
    <ContentActionsMenu
      label={t('rowActionsLabel', { title })}
      leading={leading}
      duplicate={
        canDuplicate
          ? {
              request: () =>
                duplicateContentDocumentAction(tenantId, section, id),
              listPath,
            }
          : undefined
      }
      deletion={
        canMoveToTrash
          ? {
              title,
              status,
              lockedReason: deleteLockedReason,
              moveToTrash: () =>
                moveContentDocumentToTrashAction(tenantId, section, id),
              onDeleted: () => router.refresh(),
            }
          : undefined
      }
    >
      {children}
    </ContentActionsMenu>
  );
};

'use client';

import { Menu } from '@base-ui/react/menu';
import { ContentActionsMenu } from '@platform/components/features/content-editor/content-actions-menu';
import { menuSurfaceVariants } from '@platform/components/shared/menu-surface';
import { Spinner } from '@platform/components/shared/spinner';
import type { TContentDocumentStatus } from '@platform/constants/content-editor';
import { useRouter } from '@platform/i18n/navigation';
import { duplicateContentDocumentAction } from '@platform/server/content/duplicate-content-document-action';
import { moveContentDocumentToTrashAction } from '@platform/server/content/move-content-document-to-trash-action';
import type { TContentListTarget } from '@platform/utils/content-list-query/content-list-query';
import { useNewContentDocument } from '@platform/utils/use-new-content-document/use-new-content-document';
import { SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { contentRowMenuVariants } from './content-row-menu-variants';

export type TContentRowMenuProps = {
  target: TContentListTarget;
  documentId: string;
  title: string;
  status: TContentDocumentStatus;
  children?: ReactNode;
};

export const ContentRowMenu = ({
  target,
  documentId,
  title,
  status,
  children,
}: TContentRowMenuProps) => {
  const { tenantId, section, listPath } = target;
  const t = useTranslations('contentList');
  const router = useRouter();
  const { isPending, open } = useNewContentDocument(listPath);
  const { root } = contentRowMenuVariants();

  return (
    <div className={root()}>
      {isPending && <Spinner label={t('duplicating')} size={SIZE.SM} />}
      <ContentActionsMenu
        label={t('rowActionsLabel', { title })}
        deletion={{
          title,
          status,
          moveToTrash: () =>
            moveContentDocumentToTrashAction(tenantId, section, documentId),
          onDeleted: () => router.refresh(),
        }}
      >
        <Menu.Item
          className={menuSurfaceVariants().item()}
          disabled={isPending}
          onClick={() =>
            open(
              () =>
                duplicateContentDocumentAction(tenantId, section, documentId),
              'duplicateFailed',
            )
          }
        >
          {t('duplicateAction')}
        </Menu.Item>
        {children}
      </ContentActionsMenu>
    </div>
  );
};

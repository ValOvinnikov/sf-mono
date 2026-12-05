'use client';

import { RenameTemplateDialog } from '@platform/components/features/content-editor/content-list-view/components/rename-template-dialog/rename-template-dialog';
import {
  ContentRowMenu,
  type TContentRowDocument,
} from '@platform/components/features/content-editor/content-row-menu';
import { IconMenuItem } from '@platform/components/shared/icon-menu-item';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { useCanTakeContentAction } from '@platform/context/content-viewer-provider';
import type { TContentListTarget } from '@platform/utils/content-list-query/content-list-query';
import { ICONS } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

export type TTemplateRowMenuProps = {
  target: TContentListTarget;
  document: TContentRowDocument;
  onlyOfKindReason?: string;
};

export const TemplateRowMenu = ({
  target,
  document,
  onlyOfKindReason,
}: TTemplateRowMenuProps) => {
  const t = useTranslations('templateList.rename');
  const can = useCanTakeContentAction();
  const [isRenaming, setIsRenaming] = useState(false);
  const canRename = can(document.type, CONTENT_ACTION.EDIT);

  return (
    <>
      <ContentRowMenu
        target={target}
        document={document}
        deleteLockedReason={onlyOfKindReason}
        leading={
          canRename && (
            <IconMenuItem icon={ICONS.PEN} onClick={() => setIsRenaming(true)}>
              {t('action')}
            </IconMenuItem>
          )
        }
      />
      {canRename && (
        <RenameTemplateDialog
          tenantId={target.tenantId}
          template={document}
          isOpen={isRenaming}
          onClose={() => setIsRenaming(false)}
        />
      )}
    </>
  );
};

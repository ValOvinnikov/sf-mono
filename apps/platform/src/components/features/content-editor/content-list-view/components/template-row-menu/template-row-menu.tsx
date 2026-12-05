'use client';

import { RenameTemplateDialog } from '@platform/components/features/content-editor/content-list-view/components/rename-template-dialog/rename-template-dialog';
import { ContentRowMenu } from '@platform/components/features/content-editor/content-row-menu';
import { IconMenuItem } from '@platform/components/shared/icon-menu-item';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { useCanTakeContentAction } from '@platform/context/content-viewer-provider';
import type { TContentListTarget } from '@platform/utils/content-list-query/content-list-query';
import type { TTemplateListRow } from '@platform/utils/template-list-page/template-list-page';
import { useUntitledContentTitle } from '@platform/utils/use-untitled-content-title/use-untitled-content-title';
import { ICONS } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

export type TTemplateRowMenuProps = {
  target: TContentListTarget;
  row: TTemplateListRow;
};

export const TemplateRowMenu = ({
  target,
  row: { id, type, title, status, isOnlyOfKind },
}: TTemplateRowMenuProps) => {
  const t = useTranslations('templateList');
  const tKinds = useTranslations('templateEditor.kinds');
  const untitled = useUntitledContentTitle();
  const can = useCanTakeContentAction();
  const [isRenaming, setIsRenaming] = useState(false);
  const canRename = can(type, CONTENT_ACTION.EDIT);
  const document = { id, type, title: title ?? untitled(type), status };

  return (
    <>
      <ContentRowMenu
        target={target}
        document={document}
        deleteLockedReason={
          isOnlyOfKind
            ? t('onlyOfKind', { kindPlural: tKinds(`${type}.other`) })
            : undefined
        }
        leading={
          canRename && (
            <IconMenuItem icon={ICONS.PEN} onClick={() => setIsRenaming(true)}>
              {t('rename.action')}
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

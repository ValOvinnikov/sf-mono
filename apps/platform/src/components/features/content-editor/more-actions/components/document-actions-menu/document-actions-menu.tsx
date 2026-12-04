'use client';

import { Menu } from '@base-ui/react/menu';
import {
  ContentActionsMenu,
  type TContentDeletion,
} from '@platform/components/features/content-editor/content-actions-menu';
import type { TDocumentDuplicate } from '@platform/components/features/content-editor/content-document-form';
import { useConfirmDialogContext } from '@platform/components/shared/confirm-dialog';
import { IconMenuItem } from '@platform/components/shared/icon-menu-item';
import { menuSurfaceVariants } from '@platform/components/shared/menu-surface';
import {
  CONTENT_REVERT_ICON,
  type TContentRevert,
} from '@platform/constants/content-revert';
import { useNewContentDocument } from '@platform/utils/use-new-content-document/use-new-content-document';
import { ICONS } from '@shinefold/config';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

type TDocumentActionsMenuProps = {
  label: string;
  deletion?: TContentDeletion;
  reverts: readonly TContentRevert[];
  duplicate?: TDocumentDuplicate;
  onChoose: (revert: TContentRevert) => void;
};

export const DocumentActionsMenu = ({
  label,
  deletion,
  reverts,
  duplicate,
  onChoose,
}: TDocumentActionsMenuProps) => {
  const t = useTranslations('contentEditor.revert');
  const tList = useTranslations('contentList');
  const { requestOpenChange } = useConfirmDialogContext();
  const { isPending, open } = useNewContentDocument(duplicate?.listPath);
  const { separator } = menuSurfaceVariants();

  return (
    <ContentActionsMenu label={label} deletion={deletion} isInBar={true}>
      {reverts.map((revert) => (
        <IconMenuItem
          key={revert}
          icon={CONTENT_REVERT_ICON[revert]}
          onClick={() => {
            onChoose(revert);
            requestOpenChange(true);
          }}
        >
          {t(`${revert}.action`)}
        </IconMenuItem>
      ))}
      {hasLength(reverts) && (duplicate || deletion) && (
        <Menu.Separator className={separator()} />
      )}
      {duplicate && (
        <IconMenuItem
          icon={ICONS.COPY}
          isDisabled={isPending}
          onClick={() => open(duplicate.request, 'duplicateFailed')}
        >
          {tList('duplicateAction')}
        </IconMenuItem>
      )}
    </ContentActionsMenu>
  );
};

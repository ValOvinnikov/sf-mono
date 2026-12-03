'use client';

import { Menu } from '@base-ui/react/menu';
import { ContentActionsMenu } from '@platform/components/features/content-editor/content-actions-menu';
import type { TContentDeletion } from '@platform/components/features/content-editor/content-actions-menu/components/delete-confirm-dialog/delete-confirm-dialog';
import { useConfirmDialogContext } from '@platform/components/shared/confirm-dialog';
import { menuSurfaceVariants } from '@platform/components/shared/menu-surface';
import type { TContentRevert } from '@platform/constants/content-revert';
import { useTranslations } from 'next-intl';

type TDocumentActionsMenuProps = {
  label: string;
  deletion?: TContentDeletion;
  reverts: readonly TContentRevert[];
  onChoose: (revert: TContentRevert) => void;
};

export const DocumentActionsMenu = ({
  label,
  deletion,
  reverts,
  onChoose,
}: TDocumentActionsMenuProps) => {
  const t = useTranslations('contentEditor.revert');
  const { requestOpenChange } = useConfirmDialogContext();
  const { item } = menuSurfaceVariants();

  return (
    <ContentActionsMenu label={label} deletion={deletion}>
      {reverts.map((revert) => (
        <Menu.Item
          key={revert}
          className={item()}
          onClick={() => {
            onChoose(revert);
            requestOpenChange(true);
          }}
        >
          {t(`${revert}.action`)}
        </Menu.Item>
      ))}
    </ContentActionsMenu>
  );
};

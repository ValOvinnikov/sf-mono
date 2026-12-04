'use client';

import { Menu } from '@base-ui/react/menu';
import {
  ContentActionsMenu,
  type TContentDeletion,
} from '@platform/components/features/content-editor/content-actions-menu';
import { useConfirmDialogContext } from '@platform/components/shared/confirm-dialog';
import { menuSurfaceVariants } from '@platform/components/shared/menu-surface';
import type {
  TContentRevert,
  TContentRevertCopy,
} from '@platform/constants/content-revert';
import { useTranslations } from 'next-intl';

type TDocumentActionsMenuProps = {
  label: string;
  triggerId: string;
  deletion?: TContentDeletion;
  reverts: readonly TContentRevert[];
  copyKeyOf: (revert: TContentRevert) => TContentRevertCopy;
  onChoose: (revert: TContentRevert) => void;
};

export const DocumentActionsMenu = ({
  label,
  triggerId,
  deletion,
  reverts,
  copyKeyOf,
  onChoose,
}: TDocumentActionsMenuProps) => {
  const t = useTranslations('contentEditor.revert');
  const { requestOpenChange } = useConfirmDialogContext();
  const { item } = menuSurfaceVariants();

  return (
    <ContentActionsMenu label={label} deletion={deletion} triggerId={triggerId}>
      {reverts.map((revert) => (
        <Menu.Item
          key={revert}
          className={item()}
          onClick={() => {
            onChoose(revert);
            requestOpenChange(true);
          }}
        >
          {t(`${copyKeyOf(revert)}.action`)}
        </Menu.Item>
      ))}
    </ContentActionsMenu>
  );
};

'use client';

import { Menu } from '@base-ui/react/menu';
import { useConfirmDialogContext } from '@platform/components/shared/confirm-dialog';
import { menuSurfaceVariants } from '@platform/components/shared/menu-surface';
import { useTranslations } from 'next-intl';

export const DeleteMenuItem = () => {
  const t = useTranslations('contentTrash');
  const { requestOpenChange } = useConfirmDialogContext();

  return (
    <Menu.Item
      className={menuSurfaceVariants().item()}
      onClick={() => requestOpenChange(true)}
    >
      {t('deleteAction')}
    </Menu.Item>
  );
};

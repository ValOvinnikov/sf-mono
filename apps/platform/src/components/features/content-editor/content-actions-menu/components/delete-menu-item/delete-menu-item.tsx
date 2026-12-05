'use client';

import { useConfirmDialogContext } from '@platform/components/shared/confirm-dialog';
import { IconMenuItem } from '@platform/components/shared/icon-menu-item';
import { ICONS } from '@shinefold/config';
import { useTranslations } from 'next-intl';

type TDeleteMenuItemProps = {
  lockedReason?: string;
};

export const DeleteMenuItem = ({ lockedReason }: TDeleteMenuItemProps) => {
  const t = useTranslations('contentEditor.trash');
  const { requestOpenChange } = useConfirmDialogContext();

  return (
    <IconMenuItem
      icon={ICONS.TRASH}
      isDanger={true}
      lockedReason={lockedReason}
      onClick={() => requestOpenChange(true)}
    >
      {t('deleteButton')}
    </IconMenuItem>
  );
};

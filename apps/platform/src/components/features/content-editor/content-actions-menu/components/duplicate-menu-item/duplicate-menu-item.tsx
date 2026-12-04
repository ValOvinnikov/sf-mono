'use client';

import { IconMenuItem } from '@platform/components/shared/icon-menu-item';
import { ICONS } from '@shinefold/config';
import { useTranslations } from 'next-intl';

type TDuplicateMenuItemProps = {
  isPending: boolean;
  onDuplicate: () => void;
};

export const DuplicateMenuItem = ({
  isPending,
  onDuplicate,
}: TDuplicateMenuItemProps) => {
  const t = useTranslations('contentList');

  return (
    <IconMenuItem
      icon={ICONS.COPY}
      isDisabled={isPending}
      onClick={onDuplicate}
    >
      {t('duplicateAction')}
    </IconMenuItem>
  );
};

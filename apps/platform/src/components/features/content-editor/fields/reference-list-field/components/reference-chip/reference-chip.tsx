'use client';

import { Button } from '@base-ui/react/button';
import { IconSoloControl } from '@platform/components/shared/icon-solo-control';
import { ICON_SOLO_SIZE } from '@platform/constants/icon';
import { ICONS } from '@shinefold/config';
import { useTranslations } from 'next-intl';

import { referenceChipVariants } from './reference-chip-variants';

export type TReferenceChipProps = {
  title: string;
  isDeleted: boolean;
  isRemovable: boolean;
  onRemove: () => void;
};

export const ReferenceChip = ({
  title,
  isDeleted,
  isRemovable,
  onRemove,
}: TReferenceChipProps) => {
  const t = useTranslations('contentDocumentForm.reference');
  const { root, label } = referenceChipVariants({ isDeleted });
  const removeLabel = isDeleted ? t('removeDeleted') : t('remove', { title });

  return (
    <li className={root()}>
      <span className={label()}>{title}</span>
      {isRemovable && (
        <IconSoloControl
          control={<Button onClick={onRemove} />}
          icon={ICONS.X}
          ariaLabel={removeLabel}
          tooltip={removeLabel}
          size={ICON_SOLO_SIZE.COMPACT}
        />
      )}
    </li>
  );
};

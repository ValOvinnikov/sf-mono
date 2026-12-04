'use client';

import { IconSoloButton } from '@platform/components/shared/icon-solo-button';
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
  const { root, label, remove } = referenceChipVariants({ isDeleted });
  const removeLabel = isDeleted ? t('removeDeleted') : t('remove', { title });

  return (
    <li className={root()}>
      <span className={label()}>{title}</span>
      {isRemovable && (
        <IconSoloButton
          icon={ICONS.X}
          ariaLabel={removeLabel}
          onClick={onRemove}
          className={remove()}
        />
      )}
    </li>
  );
};

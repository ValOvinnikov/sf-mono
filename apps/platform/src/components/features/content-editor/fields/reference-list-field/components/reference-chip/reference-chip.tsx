'use client';

import { PageKindGlyph } from '@platform/components/features/content-editor/page-kind-glyph';
import { IconSoloButton } from '@platform/components/shared/icon-solo-button';
import { CONTENT_GLYPH_SIZE } from '@platform/constants/content-glyph';
import { ICON_SOLO_LOOK } from '@platform/constants/icon';
import type { TPageKind } from '@platform/constants/page-kind';
import { ICONS } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

import { referenceChipVariants } from './reference-chip-variants';

export type TReferenceChipProps = {
  title: string;
  pageKind: TMaybeUndefined<TPageKind>;
  isDeleted: boolean;
  isRemovable: boolean;
  onRemove: () => void;
};

export const ReferenceChip = ({
  title,
  pageKind,
  isDeleted,
  isRemovable,
  onRemove,
}: TReferenceChipProps) => {
  const t = useTranslations('contentDocumentForm.reference');
  const { root, label } = referenceChipVariants({ isDeleted });
  const removeLabel = isDeleted ? t('removeDeleted') : t('remove', { title });

  return (
    <li className={root()}>
      {pageKind && (
        <PageKindGlyph kind={pageKind} size={CONTENT_GLYPH_SIZE.ROW} />
      )}
      <span className={label()}>{title}</span>
      {isRemovable && (
        <IconSoloButton
          icon={ICONS.X}
          ariaLabel={removeLabel}
          onClick={onRemove}
          look={ICON_SOLO_LOOK.COMPACT}
        />
      )}
    </li>
  );
};

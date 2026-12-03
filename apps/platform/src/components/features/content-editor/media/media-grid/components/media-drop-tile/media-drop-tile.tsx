'use client';

import { Button } from '@platform/components/shared/button';
import { Icon } from '@platform/components/shared/icon';
import { Text } from '@platform/components/shared/text';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { formatByteSize } from '@platform/utils/format-byte-size/format-byte-size';
import { ICONS } from '@shinefold/config';
import { useLocale, useTranslations } from 'next-intl';

import { mediaDropTileVariants } from './media-drop-tile-variants';

export type TMediaDropTileProps = {
  uploadLimitBytes: number;
  isDragging: boolean;
  isStorageFull: boolean;
  storageNoteId: string;
  onChoose: () => void;
};

export const MediaDropTile = ({
  uploadLimitBytes,
  isDragging,
  isStorageFull,
  storageNoteId,
  onChoose,
}: TMediaDropTileProps) => {
  const t = useTranslations('contentEditor.media');
  const locale = useLocale();
  const { root, icon, title } = mediaDropTileVariants({ isDragging });
  const titleText = isStorageFull
    ? t('storageFullTitle')
    : isDragging
      ? t('dropToUpload')
      : t('dropTitle');

  return (
    <Button
      variant={BUTTON_VARIANT.UNSTYLED}
      className={root()}
      isAriaDisabled={isStorageFull}
      aria-describedby={isStorageFull ? storageNoteId : undefined}
      onClick={onChoose}
    >
      <Icon name={ICONS.UPLOAD} className={icon()} />
      <span className={title()}>{titleText}</span>
      <Text variant="meta" as="span">
        {t('dropLimit', { size: formatByteSize(uploadLimitBytes, locale) })}
      </Text>
    </Button>
  );
};

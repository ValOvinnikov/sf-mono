import { Card } from '@platform/components/shared/card';
import { Text } from '@platform/components/shared/text';
import { UpgradeLinkButton } from '@platform/components/shared/upgrade-link-button';
import { UsageMeter } from '@platform/components/shared/usage-meter';
import { USAGE_LEVEL } from '@platform/constants/usage';
import type { TMediaStorage } from '@platform/server/content/media/media-library-shapes';
import { formatByteSize } from '@platform/utils/format-byte-size/format-byte-size';
import { usageMeterTone } from '@platform/utils/usage-meter-tone/usage-meter-tone';
import type { TUsageSummary } from '@platform/utils/usage-summary/usage-summary';
import { useLocale, useTranslations } from 'next-intl';
import { useId } from 'react';

import { storageCardVariants } from './storage-card-variants';

export type TStorageCardProps = {
  storage: TMediaStorage;
  summary: TUsageSummary;
  canUpgrade: boolean;
  noteId: string;
};

export const StorageCard = ({
  storage,
  summary,
  canUpgrade,
  noteId,
}: TStorageCardProps) => {
  const t = useTranslations('contentEditor.media.storage');
  const locale = useLocale();
  const titleId = useId();
  const { allowanceBytes } = storage;
  const { level, shown } = summary;
  const allowance = formatByteSize(allowanceBytes, locale);
  const isNearOrFull = level !== USAGE_LEVEL.UNDER;
  const { note } = storageCardVariants({ level });

  return (
    <Card>
      <Card.Header
        title={t('title')}
        titleId={titleId}
        supportingText={
          <>
            {isNearOrFull && (
              <>
                <span id={noteId} className={note()}>
                  {t(level === USAGE_LEVEL.FULL ? 'full' : 'nearlyFull')}
                </span>{' '}
              </>
            )}
            {t('allowance', { size: allowance })}
          </>
        }
        actions={
          <>
            <Text variant="meta" as="span">
              {t('value', {
                used: formatByteSize(shown, locale),
                allowance,
              })}
            </Text>
            {canUpgrade && isNearOrFull && (
              <UpgradeLinkButton>{t('seePlans')}</UpgradeLinkButton>
            )}
          </>
        }
      />
      <Card.Body>
        <UsageMeter
          value={shown}
          max={allowanceBytes}
          aria={{ labelledBy: titleId }}
          tone={usageMeterTone({ level, isMonthly: false, isPaused: false })}
        />
      </Card.Body>
    </Card>
  );
};

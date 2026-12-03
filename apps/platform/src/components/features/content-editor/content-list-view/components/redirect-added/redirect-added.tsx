import { StatusBadge } from '@platform/components/shared/status-badge';
import { Text } from '@platform/components/shared/text';
import { DAY_MONTH_YEAR_SHORT_UTC } from '@platform/utils/date-format-options/date-format-options';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useFormatter, useTranslations } from 'next-intl';

import { redirectAddedVariants } from './redirect-added-variants';

export type TRedirectAddedProps = {
  createdAt: Date;
  updatedByName: TMaybeUndefined<string>;
  isAutomatic: boolean;
};

export const RedirectAdded = ({
  createdAt,
  updatedByName,
  isAutomatic,
}: TRedirectAddedProps) => {
  const t = useTranslations('contentList');
  const format = useFormatter();
  const date = format.dateTime(createdAt, DAY_MONTH_YEAR_SHORT_UTC);

  if (isAutomatic) {
    return (
      <span className={redirectAddedVariants().root()}>
        <StatusBadge hasDot={false}>{t('automatic')}</StatusBadge>
        <Text as="span" variant="meta">
          {t('addedAutomatically', { date })}
        </Text>
      </span>
    );
  }

  return updatedByName ? t('addedBy', { name: updatedByName, date }) : date;
};

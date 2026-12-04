import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

export const useAlreadyOnPageReason = (
  placedOnceTypes: ReadonlySet<string>,
) => {
  const t = useTranslations('modulePicker');

  return (type: string): TMaybeUndefined<string> =>
    placedOnceTypes.has(type) ? t('alreadyOnPage') : undefined;
};

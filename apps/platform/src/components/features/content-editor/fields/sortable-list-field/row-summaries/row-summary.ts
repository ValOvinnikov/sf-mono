import { SUMMARY_JOINER } from '@platform/constants/summary';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TContentValue } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';
import type { useTranslations } from 'next-intl';

export type TRowSummaryScope = {
  language: TLocaleIsoCode;
  t: ReturnType<typeof useTranslations>;
  formatPrice: (amount: number) => string;
};

export type TRowSummaryCopy = {
  title: string;
  detail: TMaybeUndefined<string>;
  badge: TMaybeUndefined<string>;
};

export type TRowSummary = (
  member: TContentValue,
  scope: TRowSummaryScope,
) => TRowSummaryCopy;

export const joinRowTitle = (
  parts: readonly TMaybeUndefined<string>[],
): TMaybeUndefined<string> => {
  const filled = parts.filter(hasLength);

  return hasLength(filled) ? filled.join(SUMMARY_JOINER) : undefined;
};

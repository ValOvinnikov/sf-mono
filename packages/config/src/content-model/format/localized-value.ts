import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TMaybeUndefined, TNullable } from '@shinefold/config/types';

type TLocalizedEntry<TValue> = { language?: string; value?: TValue };

export const getLocalizedValue = <TValue>(
  entries: TNullable<readonly TLocalizedEntry<TValue>[]>,
  language: TLocaleIsoCode,
): TMaybeUndefined<TValue> =>
  entries?.find((entry) => entry.language === language)?.value;

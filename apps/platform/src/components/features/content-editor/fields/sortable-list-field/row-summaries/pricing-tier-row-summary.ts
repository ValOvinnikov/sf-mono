import { PRICE_PERIOD } from '@shinefold/config/constants';
import {
  readLocalizedString,
  readMembers,
  readObject,
  type TContentValue,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isOneOf } from '@shinefold/utils/primitives';
import { isNumber, values } from 'remeda';

import type { TRowSummary, TRowSummaryScope } from './row-summary';

const priceText = (
  { amount, period, isStartingAt }: TContentValue,
  { t, formatPrice }: TRowSummaryScope,
): TMaybeUndefined<string> => {
  if (!isNumber(amount)) {
    return undefined;
  }

  const price =
    amount > 0 && isOneOf(values(PRICE_PERIOD), period)
      ? t('pricePerPeriod', {
          price: formatPrice(amount),
          period: t(`periods.${period}`),
        })
      : formatPrice(amount);

  return isStartingAt === true ? t('startingAt', { price }) : price;
};

export const pricingTierRowSummary: TRowSummary = (tier, scope) => {
  const { language, t } = scope;
  const [firstPrice] = readMembers(tier.prices).map(readObject);
  const priceLabel = readLocalizedString(tier.priceLabel, language);

  return {
    title: readLocalizedString(tier.name, language) ?? t('untitledTier'),
    detail: (firstPrice && priceText(firstPrice, scope)) ?? priceLabel,
    badge: readLocalizedString(tier.highlightLabel, language)
      ? t('highlighted')
      : undefined,
  };
};

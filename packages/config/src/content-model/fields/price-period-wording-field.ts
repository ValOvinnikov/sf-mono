import { field } from '@shinefold/config/content-model/format';

import { PRICE_PERIOD } from '@shinefold/config/constants';

export const pricePeriodWordingField = () =>
  field.object('pricePeriodSuffix', {
    isCollapsed: true,
    fields: Object.values(PRICE_PERIOD).map((period) =>
      field.localized(period, field.string()),
    ),
  });

import type { TMaybeUndefined } from '@shinefold/config/types';
import { firstBy, isDefined } from 'remeda';

export const latestDate = (
  dates: readonly TMaybeUndefined<Date>[],
): TMaybeUndefined<Date> =>
  firstBy(dates.filter(isDefined), [(date) => date.getTime(), 'desc']);

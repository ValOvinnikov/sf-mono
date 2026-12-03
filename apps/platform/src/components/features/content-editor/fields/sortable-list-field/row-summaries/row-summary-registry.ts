import type { TMaybeUndefined } from '@shinefold/config/types';
import { isUndefined } from '@shinefold/utils/primitives';

import { logoItemRowSummary } from './logo-item-row-summary';
import { pricingTierRowSummary } from './pricing-tier-row-summary';
import type { TRowSummary } from './row-summary';
import { statRowSummary } from './stat-row-summary';
import { timelineItemRowSummary } from './timeline-item-row-summary';

const ROW_SUMMARIES: Partial<Record<string, TRowSummary>> = {
  pricingTier: pricingTierRowSummary,
  timelineItem: timelineItemRowSummary,
  stat: statRowSummary,
  logoItem: logoItemRowSummary,
};

export const findRowSummary = (
  typeName: TMaybeUndefined<string>,
): TMaybeUndefined<TRowSummary> =>
  isUndefined(typeName) ? undefined : ROW_SUMMARIES[typeName];

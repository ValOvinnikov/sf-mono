import type { TFieldScope } from '@shinefold/config/content-model/format';
import { isNumber } from 'remeda';

import { DISPLAY_MODE } from '@shinefold/config/constants';

const POSTS_PER_WIDE_ROW = 4;

export const doesPostCarouselFillRow = ({
  parent: { limit },
  value,
}: TFieldScope): boolean =>
  value !== DISPLAY_MODE.CAROUSEL ||
  (isNumber(limit) && limit >= POSTS_PER_WIDE_ROW);

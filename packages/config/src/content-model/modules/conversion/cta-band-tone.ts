import type { TFieldScope } from '@shinefold/config/content-model/format';
import { isUndefined } from '@shinefold/utils/primitives';

import { CTA_VARIANT } from '@shinefold/config/constants';

export const isCtaBandToneContrasting = ({
  parent,
  value,
}: TFieldScope): boolean =>
  parent['variant'] === CTA_VARIANT.BANNER ||
  isUndefined(value) ||
  value !== parent['brandVariant'];

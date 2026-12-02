import {
  BRAND_VARIANT_FIELD,
  isNotVariant,
} from '@shinefold/config/content-model/fields';
import type { TFieldScope } from '@shinefold/config/content-model/format';
import { isUndefined } from '@shinefold/utils/primitives';

import { CTA_VARIANT } from '@shinefold/config/constants';

const isNotBanner = isNotVariant(CTA_VARIANT.BANNER);

export const isCtaBandToneContrasting = (scope: TFieldScope): boolean =>
  !isNotBanner(scope) ||
  isUndefined(scope.value) ||
  scope.value !== scope.parent[BRAND_VARIANT_FIELD];

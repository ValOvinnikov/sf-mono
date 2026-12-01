import {
  readObject,
  type TRuleCheck,
} from '@shinefold/config/content-model/format';
import { hasLength, isOneOf, isString } from '@shinefold/utils/primitives';

import {
  LANDING_SLUG_PROBLEM,
  RESERVED_SLUGS,
} from '@shinefold/config/constants';

export const checkLandingSlug: TRuleCheck = ({ value, document }) => {
  const { current: slug } = readObject(value);

  if (!isString(slug) || !hasLength(slug)) {
    return [];
  }

  if (slug.includes('/')) {
    return [{ params: { reason: LANDING_SLUG_PROBLEM.SLASH } }];
  }

  return !document.parent && isOneOf(RESERVED_SLUGS, slug)
    ? [{ params: { reason: LANDING_SLUG_PROBLEM.RESERVED, slug } }]
    : [];
};

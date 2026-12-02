import { PROVISIONING_ERROR_KIND } from '@platform/constants/provisioning';
import type { TMaybeUndefined } from '@shinefold/config';
import type { TValueOf } from '@shinefold/config/utils';

export type TProvisioningErrorKind = TValueOf<typeof PROVISIONING_ERROR_KIND>;

const PERMISSION_PATTERN = /\b403\b|forbidden|missing permission/i;
const DUPLICATE_STATUS_PATTERN = /\b400\b/;
const DUPLICATE_KEYWORD_PATTERN = /already|duplicate|in use|taken|exists/i;
const NETWORK_PATTERN =
  /time(d)? ?out|econnreset|econnrefused|enotfound|network error|fetch failed|aborted/i;

export const classifyProvisioningError = (
  rawError: TMaybeUndefined<string>,
): TProvisioningErrorKind => {
  if (!rawError) return PROVISIONING_ERROR_KIND.UNKNOWN;

  if (PERMISSION_PATTERN.test(rawError))
    return PROVISIONING_ERROR_KIND.PERMISSION;

  if (
    DUPLICATE_STATUS_PATTERN.test(rawError) &&
    DUPLICATE_KEYWORD_PATTERN.test(rawError)
  ) {
    return PROVISIONING_ERROR_KIND.DUPLICATE;
  }

  if (NETWORK_PATTERN.test(rawError)) return PROVISIONING_ERROR_KIND.NETWORK;

  return PROVISIONING_ERROR_KIND.UNKNOWN;
};

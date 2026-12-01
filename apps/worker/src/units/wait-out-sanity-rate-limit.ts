import { SanityApiError } from '@shinefold/db/utils/sanity-management-client/sanity-api-error';
import {
  SANITY_RATE_LIMIT_BASE_DELAY_MS,
  SANITY_RATE_LIMIT_MAX_DELAY_MS,
  SANITY_RATE_LIMIT_STATUSES,
} from '@worker/constants/provisioning';
import { readRetryAfter } from '@worker/utils/retry-after/retry-after';
import { getStepMetadata, RetryableError } from 'workflow';

import { isFinalStepAttempt, type TUnitContext } from './run-reported-step';

function isSanityRateLimit(error: unknown): error is SanityApiError {
  return (
    error instanceof SanityApiError &&
    SANITY_RATE_LIMIT_STATUSES.includes(error.status)
  );
}

function delayedRetry(error: unknown, ctx: TUnitContext): unknown {
  if (!isSanityRateLimit(error) || isFinalStepAttempt(error, ctx)) {
    return error;
  }

  const { attempt } = getStepMetadata();
  const backoffMs = Math.min(
    SANITY_RATE_LIMIT_BASE_DELAY_MS * 2 ** (attempt - 1),
    SANITY_RATE_LIMIT_MAX_DELAY_MS,
  );
  const retryAt = readRetryAfter(error);
  const waitMs = retryAt ? retryAt.getTime() - Date.now() : backoffMs;
  return new RetryableError(error.message, {
    retryAfter: Math.min(waitMs, SANITY_RATE_LIMIT_MAX_DELAY_MS),
  });
}

export async function waitOutSanityRateLimit(
  run: () => Promise<void>,
  ctx: TUnitContext,
): Promise<void> {
  try {
    await run();
  } catch (error) {
    throw delayedRetry(error, ctx);
  }
}

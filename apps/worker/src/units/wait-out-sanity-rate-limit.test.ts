import { HTTP_STATUS } from '@shinefold/config';
import {
  PROVISIONING_UNIT_MAX_RETRIES,
  SANITY_RATE_LIMIT_BASE_DELAY_MS,
  SANITY_RATE_LIMIT_MAX_DELAY_MS,
} from '@worker/constants/provisioning';
import { RETRY_AFTER_SECOND_MS } from '@worker/constants/retry-after';
import { MOCK_NOW, freezeClock } from '@worker/testing/clock/frozen-clock';
import { MOCK_RUN_CONTEXT } from '@worker/testing/run/fixtures';
import { mockSanityApiError } from '@worker/testing/sanity-api-error/fixtures';
import { atStepAttempt } from '@worker/testing/workflow/step-attempt';
import { RetryableError } from 'workflow';

import { waitOutSanityRateLimit } from './wait-out-sanity-rate-limit';

vi.mock('workflow');

const MOCK_RETRY_AFTER_SECONDS = 45;
const MOCK_SECOND_ATTEMPT = 2;

async function thrownBy(error: unknown, ctx = MOCK_RUN_CONTEXT) {
  return waitOutSanityRateLimit(() => Promise.reject(error), ctx).catch(
    (thrown: unknown) => thrown,
  );
}

function retryDelayMs(thrown: unknown): number {
  if (!RetryableError.is(thrown)) throw new Error('expected a RetryableError');
  return thrown.retryAfter.getTime() - MOCK_NOW.getTime();
}

describe(waitOutSanityRateLimit, () => {
  beforeEach(() => {
    freezeClock();
    atStepAttempt(1);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('waits for the Retry-After Sanity sends with a 429', async () => {
    const thrown = await thrownBy(
      mockSanityApiError(
        HTTP_STATUS.TOO_MANY_REQUESTS,
        String(MOCK_RETRY_AFTER_SECONDS),
      ),
    );

    expect(retryDelayMs(thrown)).toBe(
      MOCK_RETRY_AFTER_SECONDS * RETRY_AFTER_SECOND_MS,
    );
  });

  it('backs off from the base delay when a 503 carries no Retry-After', async () => {
    const thrown = await thrownBy(
      mockSanityApiError(HTTP_STATUS.SERVICE_UNAVAILABLE),
    );

    expect(retryDelayMs(thrown)).toBe(SANITY_RATE_LIMIT_BASE_DELAY_MS);
  });

  it('doubles the wait on the next attempt', async () => {
    atStepAttempt(MOCK_SECOND_ATTEMPT);

    const thrown = await thrownBy(
      mockSanityApiError(HTTP_STATUS.TOO_MANY_REQUESTS),
    );

    expect(retryDelayMs(thrown)).toBe(SANITY_RATE_LIMIT_BASE_DELAY_MS * 2);
  });

  it('caps the wait on the last retry', async () => {
    atStepAttempt(PROVISIONING_UNIT_MAX_RETRIES);

    const thrown = await thrownBy(
      mockSanityApiError(HTTP_STATUS.TOO_MANY_REQUESTS),
    );

    expect(retryDelayMs(thrown)).toBe(SANITY_RATE_LIMIT_MAX_DELAY_MS);
  });

  it('leaves a rate limit on the final attempt to fail the step', async () => {
    atStepAttempt(PROVISIONING_UNIT_MAX_RETRIES + 1);
    const error = mockSanityApiError(HTTP_STATUS.TOO_MANY_REQUESTS);

    await expect(thrownBy(error)).resolves.toBe(error);
  });

  it('leaves a rate limit in a one-shot run to fail the step', async () => {
    const error = mockSanityApiError(HTTP_STATUS.TOO_MANY_REQUESTS);

    await expect(
      thrownBy(error, { ...MOCK_RUN_CONTEXT, isOneShot: true }),
    ).resolves.toBe(error);
  });

  it('rethrows any other Sanity API failure unchanged', async () => {
    const error = mockSanityApiError(HTTP_STATUS.PAYMENT_REQUIRED);

    await expect(thrownBy(error)).resolves.toBe(error);
  });

  it('rethrows a non-Sanity failure unchanged', async () => {
    const error = new Error('vercel rate limited');

    await expect(thrownBy(error)).resolves.toBe(error);
  });
});

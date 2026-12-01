import { HTTP_STATUS } from '@shinefold/config/constants';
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
const MOCK_LONG_RETRY_AFTER_SECONDS = 900;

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

  it('caps a Retry-After longer than the longest wait', async () => {
    const thrown = await thrownBy(
      mockSanityApiError(
        HTTP_STATUS.TOO_MANY_REQUESTS,
        String(MOCK_LONG_RETRY_AFTER_SECONDS),
      ),
    );

    expect(retryDelayMs(thrown)).toBe(SANITY_RATE_LIMIT_MAX_DELAY_MS);
  });

  it.each([
    [1, SANITY_RATE_LIMIT_BASE_DELAY_MS],
    [MOCK_SECOND_ATTEMPT, SANITY_RATE_LIMIT_BASE_DELAY_MS * 2],
    [PROVISIONING_UNIT_MAX_RETRIES, SANITY_RATE_LIMIT_MAX_DELAY_MS],
  ])(
    'backs off without a Retry-After on attempt %i for %i ms',
    async (attempt, expectedMs) => {
      atStepAttempt(attempt);

      const thrown = await thrownBy(
        mockSanityApiError(HTTP_STATUS.SERVICE_UNAVAILABLE),
      );

      expect(retryDelayMs(thrown)).toBe(expectedMs);
    },
  );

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

  it.each([
    [
      'another Sanity API failure',
      mockSanityApiError(HTTP_STATUS.PAYMENT_REQUIRED),
    ],
    ['a non-Sanity failure', new Error('vercel rate limited')],
  ])('rethrows %s unchanged', async (_label, error) => {
    await expect(thrownBy(error)).resolves.toBe(error);
  });
});

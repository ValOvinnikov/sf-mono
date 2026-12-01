import type { THttpStatus } from '@shinefold/config/constants';
import { SanityApiError } from '@shinefold/db/utils/sanity-management-client/sanity-api-error';
import { RETRY_AFTER_HEADER } from '@worker/constants/retry-after';

const MOCK_SANITY_API_ERROR_MESSAGE =
  'Sanity Management API POST /projects failed';

export function mockSanityApiError(
  status: THttpStatus,
  retryAfter?: string,
): SanityApiError {
  const headers = new Headers();
  if (retryAfter) headers.set(RETRY_AFTER_HEADER, retryAfter);
  return new SanityApiError(
    MOCK_SANITY_API_ERROR_MESSAGE,
    new Response(null, { status, headers }),
  );
}

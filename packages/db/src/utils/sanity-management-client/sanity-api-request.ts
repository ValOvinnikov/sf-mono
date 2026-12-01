import {
  SANITY_API_SURFACE,
  type TSanityApiSurface,
  HTTP_METHOD,
  MEDIA_TYPE,
} from '@shinefold/config';
import { sanityApiError } from '@shinefold/db/utils/sanity-management-client/sanity-api-error';

const SANITY_MANAGEMENT_API_BASE = 'https://api.sanity.io/v2021-06-07';

const SANITY_ACCESS_API_BASE = 'https://api.sanity.io/v2026-07-10';

// The global host, as `@sanity/cli` calls it; the project-scoped host answers a create with 2xx without creating a hook.
const SANITY_WEBHOOKS_API_BASE = 'https://api.sanity.io/v2025-08-04';

export const SANITY_API_TIMEOUT_MS = 30_000;

const API_BASE: Record<TSanityApiSurface, string> = {
  [SANITY_API_SURFACE.MANAGEMENT]: SANITY_MANAGEMENT_API_BASE,
  [SANITY_API_SURFACE.ACCESS]: SANITY_ACCESS_API_BASE,
  [SANITY_API_SURFACE.WEBHOOKS]: SANITY_WEBHOOKS_API_BASE,
};

async function sanityApiResponse(
  surface: TSanityApiSurface,
  path: string,
  token: string,
  init: RequestInit,
  allowStatus: readonly number[],
): Promise<Response> {
  const response = await fetch(`${API_BASE[surface]}${path}`, {
    ...init,
    signal: AbortSignal.timeout(SANITY_API_TIMEOUT_MS),
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': MEDIA_TYPE.JSON,
      ...init.headers,
    },
  });

  if (!response.ok && !allowStatus.includes(response.status)) {
    const body = await response.text().catch(() => '');
    throw sanityApiError(
      surface,
      init.method ?? HTTP_METHOD.GET,
      path,
      response,
      body,
    );
  }

  return response;
}

async function sanityApiRequest<T>(
  surface: TSanityApiSurface,
  path: string,
  token: string,
  init: RequestInit,
): Promise<T> {
  const response = await sanityApiResponse(surface, path, token, init, []);
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export function sanityManagementResponse(
  path: string,
  token: string,
  init: RequestInit,
  allowStatus: readonly number[],
): Promise<Response> {
  return sanityApiResponse(
    SANITY_API_SURFACE.MANAGEMENT,
    path,
    token,
    init,
    allowStatus,
  );
}

export function sanityAccessResponse(
  path: string,
  token: string,
  init: RequestInit,
  allowStatus: readonly number[],
): Promise<Response> {
  return sanityApiResponse(
    SANITY_API_SURFACE.ACCESS,
    path,
    token,
    init,
    allowStatus,
  );
}

export function sanityWebhooksResponse(
  path: string,
  token: string,
  init: RequestInit,
  allowStatus: readonly number[],
): Promise<Response> {
  return sanityApiResponse(
    SANITY_API_SURFACE.WEBHOOKS,
    path,
    token,
    init,
    allowStatus,
  );
}

export function sanityManagementRequest<T>(
  path: string,
  token: string,
  init: RequestInit = {},
): Promise<T> {
  return sanityApiRequest<T>(SANITY_API_SURFACE.MANAGEMENT, path, token, init);
}

export function sanityAccessRequest<T>(
  path: string,
  token: string,
  init: RequestInit = {},
): Promise<T> {
  return sanityApiRequest<T>(SANITY_API_SURFACE.ACCESS, path, token, init);
}

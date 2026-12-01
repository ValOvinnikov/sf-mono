import { SANITY_API_SURFACE, type TSanityApiSurface } from '@shinefold/config';

const API_SURFACE_LABEL: Record<TSanityApiSurface, string> = {
  [SANITY_API_SURFACE.MANAGEMENT]: 'Management',
  [SANITY_API_SURFACE.ACCESS]: 'Access',
  [SANITY_API_SURFACE.WEBHOOKS]: 'Webhooks',
};

export class SanityApiError extends Error {
  readonly status: number;
  readonly headers: Headers;

  constructor(message: string, response: Response) {
    super(message);
    this.name = 'SanityApiError';
    this.status = response.status;
    this.headers = response.headers;
  }
}

export function sanityApiError(
  surface: TSanityApiSurface,
  method: string,
  path: string,
  response: Response,
  body: string,
): SanityApiError {
  return new SanityApiError(
    `Sanity ${API_SURFACE_LABEL[surface]} API ${method} ${path} failed: ${response.status} ${body}`,
    response,
  );
}

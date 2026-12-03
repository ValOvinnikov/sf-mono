export const CACHE_CONTROL = {
  PRIVATE_NO_STORE: 'private, no-store',
  PUBLIC_ONE_MINUTE: 'public, max-age=60, s-maxage=60',
  PUBLIC_IMMUTABLE: 'public, max-age=31536000, immutable',
  PUBLIC_IMMUTABLE_CDN:
    'public, max-age=31536000, s-maxage=31536000, immutable',
} as const;

export const CACHE_CONTROL_HEADER = 'cache-control';

export const ROBOTS_DIRECTIVE = {
  NOINDEX: 'noindex',
} as const;

export const RETRY_AFTER_HEADER = 'retry-after';

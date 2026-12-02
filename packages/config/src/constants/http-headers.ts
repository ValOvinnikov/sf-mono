export const REQUEST_HEADER = {
  ORIGIN: 'origin',
  SEC_FETCH_SITE: 'sec-fetch-site',
  CONTENT_TYPE: 'content-type',
  VERCEL_PROTECTION_BYPASS: 'x-vercel-protection-bypass',
  VERCEL_SET_BYPASS_COOKIE: 'x-vercel-set-bypass-cookie',
} as const;

export const MEDIA_TYPE = {
  JSON: 'application/json',
  TEXT: 'text/plain',
  SVG: 'image/svg+xml',
  JPEG: 'image/jpeg',
} as const;

export const VERCEL_BYPASS_COOKIE = {
  SAME_SITE_LAX: 'true',
} as const;

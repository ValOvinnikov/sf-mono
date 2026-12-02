// The base only lets a site-relative path parse; it never reaches the result.
const RELATIVE_URL_BASE = 'http://localhost';

export const toUrlPathname = (url: string): string =>
  new URL(url, RELATIVE_URL_BASE).pathname;

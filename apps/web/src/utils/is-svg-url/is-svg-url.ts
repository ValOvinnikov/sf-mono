import { IMAGE_FILE_EXTENSION } from '@web/constants/image';

// The base only lets a site-relative path parse; it never reaches the result.
const RELATIVE_URL_BASE = 'http://localhost';

export const isSvgUrl = (url: string): boolean =>
  new URL(url, RELATIVE_URL_BASE).pathname
    .toLowerCase()
    .endsWith(IMAGE_FILE_EXTENSION.SVG);

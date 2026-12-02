import { IMAGE_FILE_EXTENSION } from '@web/constants/image';
import { toUrlPathname } from '@web/utils/to-url-pathname';

export const isSvgUrl = (url: string): boolean =>
  toUrlPathname(url).toLowerCase().endsWith(IMAGE_FILE_EXTENSION.SVG);

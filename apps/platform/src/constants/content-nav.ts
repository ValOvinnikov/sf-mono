import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { ICONS } from '@shinefold/config';

export const CONTENT_NAV_SECTIONS = [
  { section: CONTENT_SECTION.POSTS, icon: ICONS.PEN },
  { section: CONTENT_SECTION.MEDIA, icon: ICONS.CAMERA },
] as const;

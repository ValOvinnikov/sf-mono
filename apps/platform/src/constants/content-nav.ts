import {
  CONTENT_SECTION,
  type TContentSection,
} from '@platform/constants/content-editor';
import { ICONS } from '@shinefold/config';

export const CONTENT_NAV_SECTIONS = [
  { section: CONTENT_SECTION.PAGES, icon: ICONS.BOOK },
  { section: CONTENT_SECTION.POSTS, icon: ICONS.PEN },
  { section: CONTENT_SECTION.MEDIA, icon: ICONS.CAMERA },
] as const;

export const MORE_CONTENT_SECTIONS = [
  CONTENT_SECTION.TOPICS,
  CONTENT_SECTION.TAGS,
  CONTENT_SECTION.PEOPLE,
  CONTENT_SECTION.REUSABLE_BLOCKS,
  CONTENT_SECTION.LINKS,
  CONTENT_SECTION.REDIRECTS,
  CONTENT_SECTION.SITE_DETAILS,
  CONTENT_SECTION.TRASH,
] as const satisfies readonly TContentSection[];

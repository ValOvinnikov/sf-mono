import {
  CONTENT_SECTION,
  FOOTER_TYPE,
  NAVIGATION_TYPE,
} from '@platform/constants/content-editor';
import type { TSingletonContentSection } from '@platform/constants/singleton-editors';

export const LINK_SET_SECTIONS = [
  CONTENT_SECTION.NAVIGATION,
  CONTENT_SECTION.FOOTER,
] as const satisfies readonly TSingletonContentSection[];

export type TLinkSetSection = (typeof LINK_SET_SECTIONS)[number];

export const LINK_SET_TYPES = [NAVIGATION_TYPE, FOOTER_TYPE] as const;

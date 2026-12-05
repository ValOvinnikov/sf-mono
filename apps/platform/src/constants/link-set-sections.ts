import { CONTENT_SECTION } from '@platform/constants/content-editor';
import type { TSingletonContentSection } from '@platform/constants/content-section-editors';

export const LINK_SET_SECTIONS = [
  CONTENT_SECTION.NAVIGATION,
  CONTENT_SECTION.FOOTER,
] as const satisfies readonly TSingletonContentSection[];

export type TLinkSetSection = (typeof LINK_SET_SECTIONS)[number];

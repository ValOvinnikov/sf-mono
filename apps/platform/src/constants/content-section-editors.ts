import {
  CONTENT_SECTION,
  FOOTER_DOCUMENT_ID,
  FOOTER_TYPE,
  HOME_PREVIEW_DOCUMENT_ID,
  NAVIGATION_DOCUMENT_ID,
  NAVIGATION_TYPE,
  REDIRECT_TYPE,
  SITE_DETAILS_DOCUMENT_ID,
  SITE_DETAILS_TYPE,
  type TContentSection,
} from '@platform/constants/content-editor';
import { PAGE_TREE_TYPES } from '@platform/constants/page-tree';
import { TEMPLATE_KIND_TYPES } from '@platform/constants/template-kinds';
import { LINK_DOCUMENT_TYPE } from '@platform/utils/link-document-type/link-document-type';
import { MODULE_PACK_BY_TYPE } from '@shinefold/config';
import { PERSON_TYPE, POST_PAGE_TYPE } from '@shinefold/config/constants';
import type { TValueOf } from '@shinefold/config/utils';
import { flatMap, keys, values } from 'remeda';

export const CONTENT_EDITOR_VIEW = {
  STANDARD: 'STANDARD',
  PAGE: 'PAGE',
  POST: 'POST',
  TEMPLATE: 'TEMPLATE',
  LINK_SET: 'LINK_SET',
} as const;

type TContentEditorView = TValueOf<typeof CONTENT_EDITOR_VIEW>;

export type TContentSectionEditor = {
  types: readonly string[];
  inPlaceTypes?: readonly string[];
  view: TContentEditorView;
  hasListValues?: boolean;
};

const LINK_SET_EDITOR = {
  inPlaceTypes: [LINK_DOCUMENT_TYPE],
  view: CONTENT_EDITOR_VIEW.LINK_SET,
} as const;

export const MODULE_TYPES = keys(MODULE_PACK_BY_TYPE);

export const CONTENT_SECTION_EDITORS = {
  [CONTENT_SECTION.PAGES]: {
    types: PAGE_TREE_TYPES,
    inPlaceTypes: MODULE_TYPES,
    view: CONTENT_EDITOR_VIEW.PAGE,
  },
  [CONTENT_SECTION.POSTS]: {
    types: [POST_PAGE_TYPE],
    inPlaceTypes: MODULE_TYPES,
    view: CONTENT_EDITOR_VIEW.POST,
  },
  [CONTENT_SECTION.TEMPLATES]: {
    types: TEMPLATE_KIND_TYPES,
    inPlaceTypes: MODULE_TYPES,
    view: CONTENT_EDITOR_VIEW.TEMPLATE,
  },
  [CONTENT_SECTION.TOPICS]: {
    types: ['blog_topic'],
    view: CONTENT_EDITOR_VIEW.STANDARD,
  },
  [CONTENT_SECTION.TAGS]: {
    types: ['blog_tag'],
    view: CONTENT_EDITOR_VIEW.STANDARD,
  },
  [CONTENT_SECTION.PEOPLE]: {
    types: [PERSON_TYPE],
    view: CONTENT_EDITOR_VIEW.STANDARD,
  },
  [CONTENT_SECTION.REUSABLE_BLOCKS]: {
    types: ['block_faq', 'block_testimonial', 'block_feature'],
    view: CONTENT_EDITOR_VIEW.STANDARD,
  },
  [CONTENT_SECTION.LINKS]: {
    types: [LINK_DOCUMENT_TYPE],
    view: CONTENT_EDITOR_VIEW.STANDARD,
  },
  [CONTENT_SECTION.REDIRECTS]: {
    types: [REDIRECT_TYPE],
    view: CONTENT_EDITOR_VIEW.STANDARD,
    hasListValues: true,
  },
  [CONTENT_SECTION.SITE_DETAILS]: {
    types: [SITE_DETAILS_TYPE],
    view: CONTENT_EDITOR_VIEW.STANDARD,
  },
  [CONTENT_SECTION.NAVIGATION]: {
    types: [NAVIGATION_TYPE],
    ...LINK_SET_EDITOR,
  },
  [CONTENT_SECTION.FOOTER]: { types: [FOOTER_TYPE], ...LINK_SET_EDITOR },
} as const satisfies Partial<Record<TContentSection, TContentSectionEditor>>;

export type TEditableContentSection = keyof typeof CONTENT_SECTION_EDITORS;

type TSingletonEditor = {
  documentId: string;
  listSection: TContentSection;
  previewDocumentId: string;
};

export const SINGLETON_EDITORS = {
  [CONTENT_SECTION.SITE_DETAILS]: {
    documentId: SITE_DETAILS_DOCUMENT_ID,
    listSection: CONTENT_SECTION.MORE,
    previewDocumentId: SITE_DETAILS_DOCUMENT_ID,
  },
  [CONTENT_SECTION.NAVIGATION]: {
    documentId: NAVIGATION_DOCUMENT_ID,
    listSection: CONTENT_SECTION.NAVIGATION,
    previewDocumentId: HOME_PREVIEW_DOCUMENT_ID,
  },
  [CONTENT_SECTION.FOOTER]: {
    documentId: FOOTER_DOCUMENT_ID,
    listSection: CONTENT_SECTION.MORE,
    previewDocumentId: HOME_PREVIEW_DOCUMENT_ID,
  },
} as const satisfies Partial<Record<TEditableContentSection, TSingletonEditor>>;

export type TSingletonContentSection = keyof typeof SINGLETON_EDITORS;

export const CONTENT_EDITOR_TYPES = flatMap(
  values(CONTENT_SECTION_EDITORS),
  ({ types }) => types,
);

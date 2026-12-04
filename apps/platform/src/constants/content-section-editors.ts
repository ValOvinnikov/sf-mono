import {
  CONTENT_SECTION,
  REDIRECT_TYPE,
  SITE_DETAILS_TYPE,
  type TContentSection,
} from '@platform/constants/content-editor';
import { PAGE_TREE_TYPES } from '@platform/constants/page-tree';
import { MODULE_PACK_BY_TYPE } from '@shinefold/config';
import { PERSON_TYPE, POST_PAGE_TYPE } from '@shinefold/config/constants';
import type { TTemplateType } from '@shinefold/config/content-model';
import type { TValueOf } from '@shinefold/config/utils';
import { flatMap, keys, values } from 'remeda';

export const CONTENT_EDITOR_VIEW = {
  STANDARD: 'STANDARD',
  PAGE: 'PAGE',
  POST: 'POST',
  TEMPLATE: 'TEMPLATE',
} as const;

type TContentEditorView = TValueOf<typeof CONTENT_EDITOR_VIEW>;

export const TEMPLATE_KIND_TYPES = [
  'template_home',
  'template_post',
  'template_postIndex',
  'template_topic',
  'template_topicIndex',
  'template_tag',
  'template_tagIndex',
  'template_landing',
  'template_privacyIndex',
  'template_legalIndex',
] as const satisfies readonly TTemplateType[];

export type TContentSectionEditor = {
  types: readonly string[];
  inPlaceTypes?: readonly string[];
  view: TContentEditorView;
  hasListValues?: boolean;
};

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
    types: ['link'],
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
} as const satisfies Partial<Record<TContentSection, TContentSectionEditor>>;

export type TEditableContentSection = keyof typeof CONTENT_SECTION_EDITORS;

export const CONTENT_EDITOR_TYPES = flatMap(
  values(CONTENT_SECTION_EDITORS),
  ({ types }) => types,
);

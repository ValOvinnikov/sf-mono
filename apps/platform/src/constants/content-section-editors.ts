import {
  CONTENT_SECTION,
  type TContentSection,
} from '@platform/constants/content-editor';
import { PAGE_TREE_TYPES } from '@platform/constants/page-tree';
import { isModuleContentType } from '@platform/utils/module-content-type/module-content-type';
import { PERSON_TYPE, POST_PAGE_TYPE } from '@shinefold/config/constants';
import { contentTypes } from '@shinefold/config/content-model';
import type { TValueOf } from '@shinefold/config/utils';
import { flatMap, values } from 'remeda';

export const CONTENT_EDITOR_VIEW = {
  STANDARD: 'STANDARD',
  PAGE: 'PAGE',
  POST: 'POST',
} as const;

type TContentEditorView = TValueOf<typeof CONTENT_EDITOR_VIEW>;

export type TContentSectionEditor = {
  types: readonly string[];
  inPlaceTypes?: readonly string[];
  view: TContentEditorView;
  hasListValues?: boolean;
};

const MODULE_TYPES = contentTypes
  .map(({ name }) => name)
  .filter(isModuleContentType);

export const CONTENT_SECTION_EDITORS = {
  [CONTENT_SECTION.PAGES]: {
    types: PAGE_TREE_TYPES,
    inPlaceTypes: MODULE_TYPES,
    view: CONTENT_EDITOR_VIEW.PAGE,
  },
  [CONTENT_SECTION.POSTS]: {
    types: [POST_PAGE_TYPE],
    view: CONTENT_EDITOR_VIEW.POST,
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
    types: ['redirect'],
    view: CONTENT_EDITOR_VIEW.STANDARD,
    hasListValues: true,
  },
  [CONTENT_SECTION.SITE_DETAILS]: {
    types: ['settings_site'],
    view: CONTENT_EDITOR_VIEW.STANDARD,
  },
} as const satisfies Partial<Record<TContentSection, TContentSectionEditor>>;

export type TEditableContentSection = keyof typeof CONTENT_SECTION_EDITORS;

export const CONTENT_EDITOR_TYPES = flatMap(
  values(CONTENT_SECTION_EDITORS),
  ({ types }) => types,
);

import { PAGE_TREE_TYPES } from '@platform/constants/page-tree';
import { FIELD_KIND, PERSON_TYPE } from '@shinefold/config/constants';
import { STARTER_DOCUMENT_IDS } from '@shinefold/config/starter-content/starter-document-ids';
import type { TValueOf } from '@shinefold/config/utils';
import { MEMBERSHIP_ROLE, type TMembershipRole } from '@shinefold/db/constants';

export const CONTENT_SEGMENT = 'content';

export const CONTENT_SECTION = {
  PAGES: 'pages',
  MEDIA: 'media',
  MORE: 'more',
  TOPICS: 'topics',
  TAGS: 'tags',
  PEOPLE: 'people',
  REUSABLE_BLOCKS: 'reusable-blocks',
  LINKS: 'links',
  SITE_DETAILS: 'site-details',
  TRASH: 'trash',
} as const;

export type TContentSection = TValueOf<typeof CONTENT_SECTION>;

export const MORE_CONTENT_SECTIONS = [
  CONTENT_SECTION.TOPICS,
  CONTENT_SECTION.TAGS,
  CONTENT_SECTION.PEOPLE,
  CONTENT_SECTION.REUSABLE_BLOCKS,
  CONTENT_SECTION.LINKS,
  CONTENT_SECTION.SITE_DETAILS,
  CONTENT_SECTION.TRASH,
] as const satisfies readonly TContentSection[];

export const CONTENT_EDITOR_ROLES: readonly TMembershipRole[] = [
  MEMBERSHIP_ROLE.OWNER,
  MEMBERSHIP_ROLE.EDITOR,
];

export const CONTENT_EDITOR_VIEW = {
  STANDARD: 'STANDARD',
} as const;

type TContentEditorView = TValueOf<typeof CONTENT_EDITOR_VIEW>;

export const CONTENT_DOCUMENT_STATUS = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  CHANGED: 'CHANGED',
} as const;

export type TContentDocumentStatus = TValueOf<typeof CONTENT_DOCUMENT_STATUS>;

export const CONTENT_FIELD_KIND = {
  STRING: FIELD_KIND.STRING,
  TEXT: FIELD_KIND.TEXT,
  NUMBER: FIELD_KIND.NUMBER,
  URL: FIELD_KIND.URL,
  BOOLEAN: FIELD_KIND.BOOLEAN,
  CHOICE_DROPDOWN: 'CHOICE_DROPDOWN',
  CHOICE_RADIO: 'CHOICE_RADIO',
  CHOICE_SEGMENTED: 'CHOICE_SEGMENTED',
  CHOICE_TILES: 'CHOICE_TILES',
  SLUG: FIELD_KIND.SLUG,
  DATETIME: FIELD_KIND.DATETIME,
  REFERENCE: FIELD_KIND.REFERENCE,
  ARRAY_OF_REFERENCES: 'ARRAY_OF_REFERENCES',
  ARRAY_OF_OBJECTS: 'ARRAY_OF_OBJECTS',
  IMAGE: FIELD_KIND.IMAGE,
  RICH_TEXT: FIELD_KIND.RICH_TEXT,
  CODE: FIELD_KIND.CODE,
  GROUP: 'GROUP',
} as const;

export type TContentFieldKind = TValueOf<typeof CONTENT_FIELD_KIND>;

type TContentSectionEditor = {
  types: readonly string[];
  view: TContentEditorView;
};

export const CONTENT_SECTION_EDITORS = {
  [CONTENT_SECTION.PAGES]: {
    types: PAGE_TREE_TYPES,
    view: CONTENT_EDITOR_VIEW.STANDARD,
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
  [CONTENT_SECTION.SITE_DETAILS]: {
    types: ['settings_site'],
    view: CONTENT_EDITOR_VIEW.STANDARD,
  },
} as const satisfies Partial<Record<TContentSection, TContentSectionEditor>>;

export type TEditableContentSection = keyof typeof CONTENT_SECTION_EDITORS;

export const CONTENT_FIELD_LOCK = {
  NOT_ON_PLAN: 'NOT_ON_PLAN',
  FEATURE_OFF: 'FEATURE_OFF',
} as const;

export type TContentFieldLock = TValueOf<typeof CONTENT_FIELD_LOCK>;

export const SITE_DETAILS_DOCUMENT_ID = STARTER_DOCUMENT_IDS.SITE;

export const CONTENT_PUBLISH_BAR_TEST_ID = 'content-publish-bar';
export const CONTENT_SAVE_STATUS_TEST_ID = 'content-save-status';
export const REVEALED_FIELDS_TEST_ID = 'revealed-fields';

export const CONTENT_EDITOR_LOG = {
  PUBLISH_FAILED: 'content_editor.publish_failed',
  PUBLISH_REFUSED: 'content_editor.publish_refused',
  REVALIDATE_ERROR: 'content_editor.revalidate_error',
  REVALIDATE_FAILED: 'content_editor.revalidate_failed',
  REVALIDATE_SKIPPED: 'content_editor.revalidate_skipped',
  REFERENCE_CANDIDATES_FAILED: 'content_editor.reference_candidates_failed',
  SAVE_DRAFT_FAILED: 'content_editor.save_draft_failed',
  SAVE_DRAFT_REFUSED: 'content_editor.save_draft_refused',
  PAGE_REORDER_FAILED: 'content_editor.page_reorder_failed',
  PAGE_MOVE_FAILED: 'content_editor.page_move_failed',
  PAGE_RANK_SKIPPED: 'content_editor.page_rank_skipped',
} as const;

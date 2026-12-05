import { POST_FIELD } from '@platform/constants/post-editor';
import { FIELD_KIND, POST_PAGE_TYPE } from '@shinefold/config/constants';
import { REDIRECT_IS_AUTOMATIC_FIELD } from '@shinefold/config/content-model';
import { STARTER_DOCUMENT_IDS } from '@shinefold/config/starter-content/starter-document-ids';
import type { TValueOf } from '@shinefold/config/utils';

export const CONTENT_SEGMENT = 'content';

export const REDIRECT_TYPE = 'redirect';

export const SITE_DETAILS_TYPE = 'settings_site';

export const NAVIGATION_TYPE = 'settings_navigation';

export const FOOTER_TYPE = 'settings_footer';

export const CONTENT_SECTION = {
  PAGES: 'pages',
  POSTS: 'posts',
  MODULES: 'modules',
  TEMPLATES: 'templates',
  MEDIA: 'media',
  MORE: 'more',
  TOPICS: 'topics',
  TAGS: 'tags',
  PEOPLE: 'people',
  REUSABLE_BLOCKS: 'reusable-blocks',
  LINKS: 'links',
  REDIRECTS: 'redirects',
  SITE_DETAILS: 'site-details',
  NAVIGATION: 'navigation',
  FOOTER: 'footer',
  TRASH: 'trash',
} as const;

export type TContentSection = TValueOf<typeof CONTENT_SECTION>;

export const CONTENT_DOCUMENT_STATUS = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  CHANGED: 'CHANGED',
  SCHEDULED: 'SCHEDULED',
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
  ARRAY_OF_MODULES: 'ARRAY_OF_MODULES',
  ARRAY_OF_OBJECTS: 'ARRAY_OF_OBJECTS',
  IMAGE: FIELD_KIND.IMAGE,
  RICH_TEXT: FIELD_KIND.RICH_TEXT,
  CODE: FIELD_KIND.CODE,
  TABLE: 'TABLE',
  CODE_LANGUAGE: 'CODE_LANGUAGE',
  HIGHLIGHTED_LINES: 'HIGHLIGHTED_LINES',
  GROUP: 'GROUP',
} as const;

export type TContentFieldKind = TValueOf<typeof CONTENT_FIELD_KIND>;

export const CONTENT_FIELD_LOCK = {
  NOT_ON_PLAN: 'NOT_ON_PLAN',
  FEATURE_OFF: 'FEATURE_OFF',
} as const;

export type TContentFieldLock = TValueOf<typeof CONTENT_FIELD_LOCK>;

export const SANITY_BUILT_IN_TYPE = {
  IMAGE: 'image',
  REFERENCE: 'reference',
} as const;

export const SITE_DETAILS_DOCUMENT_ID = STARTER_DOCUMENT_IDS.SITE;

export const NAVIGATION_DOCUMENT_ID = STARTER_DOCUMENT_IDS.NAVIGATION;

export const FOOTER_DOCUMENT_ID = STARTER_DOCUMENT_IDS.FOOTER;

export const HOME_PREVIEW_DOCUMENT_ID = STARTER_DOCUMENT_IDS.HOME;

export const KEPT_DRAFT_FIELDS: Partial<Record<string, readonly string[]>> = {
  [POST_PAGE_TYPE]: [POST_FIELD.SUMMARY],
  [REDIRECT_TYPE]: [REDIRECT_IS_AUTOMATIC_FIELD],
};

export const PUBLISH_DATE_FIELD_BY_TYPE: Partial<Record<string, string>> = {
  [POST_PAGE_TYPE]: POST_FIELD.PUBLISHED_AT,
};

export const CONTENT_PUBLISH_BAR_TEST_ID = 'content-publish-bar';
export const CONTENT_SAVE_STATUS_TEST_ID = 'content-save-status';
export const DOCUMENT_PROBLEM_ALERT_TEST_ID = 'document-problem-alert';
export const REVEALED_FIELDS_TEST_ID = 'revealed-fields';

export const CONTENT_EDITOR_SEARCH_PARAM = {
  FIELD: 'field',
} as const;

export const CONTENT_EDITOR_LOG = {
  PUBLISH_FAILED: 'content_editor.publish_failed',
  PUBLISH_CHECK_FAILED: 'content_editor.publish_check_failed',
  PUBLISH_REDIRECT_FAILED: 'content_editor.publish_redirect_failed',
  PUBLISH_REFUSED: 'content_editor.publish_refused',
  UNPUBLISH_FAILED: 'content_editor.unpublish_failed',
  DISCARD_DRAFT_FAILED: 'content_editor.discard_draft_failed',
  REVALIDATE_ERROR: 'content_editor.revalidate_error',
  REVALIDATE_FAILED: 'content_editor.revalidate_failed',
  REVALIDATE_SKIPPED: 'content_editor.revalidate_skipped',
  REFERENCE_CANDIDATES_FAILED: 'content_editor.reference_candidates_failed',
  PAGE_LANGUAGES_FAILED: 'content_editor.page_languages_failed',
  MODULE_LIBRARY_FAILED: 'content_editor.module_library_failed',
  LOAD_DRAFT_FAILED: 'content_editor.load_draft_failed',
  SAVE_DRAFT_FAILED: 'content_editor.save_draft_failed',
  MATCHING_DRAFT_DISCARD_FAILED: 'content_editor.matching_draft_discard_failed',
  SAVE_DRAFT_REFUSED: 'content_editor.save_draft_refused',
  MATCH_SETTING_FAILED: 'content_editor.match_setting_failed',
  MATCH_SETTING_REFUSED: 'content_editor.match_setting_refused',
  PAGE_REORDER_FAILED: 'content_editor.page_reorder_failed',
  PAGE_MOVE_FAILED: 'content_editor.page_move_failed',
  PAGE_RANK_SKIPPED: 'content_editor.page_rank_skipped',
  RICH_TEXT_LINKS_FAILED: 'content_editor.rich_text_links_failed',
  RICH_TEXT_LINK_SAVE_FAILED: 'content_editor.rich_text_link_save_failed',
  POST_SEND_STATUS_FAILED: 'content_editor.post_send_status_failed',
  POST_SEND_NOW_FAILED: 'content_editor.post_send_now_failed',
  POST_TEST_SEND_FAILED: 'content_editor.post_test_send_failed',
  POST_SUMMARY_WRITE_FAILED: 'content_editor.post_summary_write_failed',
  POST_SUMMARY_WRITE_SKIPPED: 'content_editor.post_summary_write_skipped',
  CREATE_TRANSLATION_FAILED: 'content_editor.create_translation_failed',
  AUDIT_FAILED: 'content_editor.audit_failed',
} as const;

export const NO_IDS: ReadonlySet<string> = new Set();

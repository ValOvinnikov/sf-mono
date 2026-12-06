import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import { CONTENT_PERMISSION_REFUSAL } from '@platform/constants/content-permissions';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { DATA_TABLE_COLUMN } from '@platform/constants/data-table';
import { TENANT_REFUSAL, TENANT_VISIBILITY } from '@platform/constants/tenant';
import { TEXT_INPUT_TYPE } from '@platform/constants/text-input';
import type { TValueOf } from '@shinefold/config/utils';

export const CONTENT_LIST_STATUS = {
  ALL: TENANT_VISIBILITY.ALL,
  ...CONTENT_DOCUMENT_STATUS,
  UNTRANSLATED: 'UNTRANSLATED',
} as const;

export type TContentListStatus = TValueOf<typeof CONTENT_LIST_STATUS>;

export const CONTENT_LIST_FILTER_STATUSES = [
  CONTENT_LIST_STATUS.ALL,
  CONTENT_LIST_STATUS.PUBLISHED,
  CONTENT_LIST_STATUS.DRAFT,
  CONTENT_LIST_STATUS.CHANGED,
] as const satisfies readonly TContentListStatus[];

export const PAGE_TREE_FILTER_STATUSES = [
  CONTENT_LIST_STATUS.ALL,
  CONTENT_LIST_STATUS.UNTRANSLATED,
] as const satisfies readonly TContentListStatus[];

export type TPageTreeFilterStatus = (typeof PAGE_TREE_FILTER_STATUSES)[number];

export const CONTENT_LIST_SECTION_FILTER_STATUSES: Partial<
  Record<TEditableContentSection, readonly TContentListStatus[]>
> = {
  [CONTENT_SECTION.POSTS]: [
    ...CONTENT_LIST_FILTER_STATUSES,
    CONTENT_LIST_STATUS.SCHEDULED,
  ],
};

export const CONTENT_LIST_SEARCH_PARAM = {
  STATUS: 'status',
  SEARCH: TEXT_INPUT_TYPE.SEARCH,
  PAGE: 'page',
} as const;

export const CONTENT_LIST_PAGE_SIZE = 20;

export const CONTENT_LIST_SEARCH_INPUT_ID = 'content-list-search-input';

export const CONTENT_LIST_FILTER_CONTROL = {
  SEGMENTED: 'SEGMENTED',
  SELECT: 'SELECT',
} as const;

export type TContentListFilterControl = TValueOf<
  typeof CONTENT_LIST_FILTER_CONTROL
>;

export const CONTENT_DOCUMENT_REFUSAL = {
  NOT_FOUND: TENANT_REFUSAL.NOT_FOUND,
  ARCHIVED: TENANT_REFUSAL.ARCHIVED,
  PERMANENT: 'PERMANENT',
  OWNER_ONLY: CONTENT_PERMISSION_REFUSAL.OWNER_ONLY,
  AT_CEILING: 'AT_CEILING',
} as const;

export type TContentDocumentRefusal = TValueOf<typeof CONTENT_DOCUMENT_REFUSAL>;

export const CONTENT_DOCUMENT_LOG = {
  CREATE_FAILED: 'content.create_failed',
  DUPLICATE_FAILED: 'content.duplicate_failed',
  RENAME_FAILED: 'content.rename_failed',
  TEMPLATE_DISCARD_FAILED: 'content.template_discard_failed',
} as const;

export const CONTENT_LIST_COLUMN = {
  TITLE: 'TITLE',
  FROM: 'FROM',
  TO: 'TO',
  ADDED: 'ADDED',
  STATUS: 'STATUS',
  KIND: 'KIND',
  TOPIC: 'TOPIC',
  USED_ON: 'USED_ON',
  USED_BY: 'USED_BY',
  LANGUAGES: 'LANGUAGES',
  UPDATED: 'UPDATED',
  ACTIONS: DATA_TABLE_COLUMN.ACTIONS,
} as const;

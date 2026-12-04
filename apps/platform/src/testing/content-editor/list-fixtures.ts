import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import {
  CONTENT_DOCUMENT_REFUSAL,
  CONTENT_LIST_STATUS,
} from '@platform/constants/content-list';
import type { TContentTrashLink } from '@platform/server/content-editor/load-content-trash';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_LINK_TITLE,
  MOCK_LINK_TYPE_NAME,
} from '@platform/testing/content-editor/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import type { TContentListPage } from '@platform/utils/content-list-page/content-list-page';
import type {
  TContentListQuery,
  TContentListTarget,
} from '@platform/utils/content-list-query/content-list-query';
import type { TContentListRow } from '@platform/utils/content-list-row/content-list-row';
import { adminRoutes } from '@platform/utils/routes/routes';
import { ACTION_OUTCOME } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentListRowWithValues } from '@shinefold/db/queries/content-documents/list-content-document-rows/list-content-document-rows';

const contentListFaker = createMockFaker(8414);

export const MOCK_CONTENT_LIST_PATH = '/dashboard/content/links';
export const MOCK_NEW_DOCUMENT_ID = contentListFaker.string.uuid();
export const MOCK_COPY_DOCUMENT_ID = contentListFaker.string.uuid();
export const MOCK_TRASH_COUNT = contentListFaker.number.int({ min: 2, max: 9 });

export const mockContentTrashLink = (): TContentTrashLink => ({
  count: MOCK_TRASH_COUNT,
  href: adminRoutes.dashboardContent(CONTENT_SECTION.TRASH),
});

export const mockContentDocumentHref = (id = MOCK_CONTENT_DOCUMENT_ID) =>
  `${MOCK_CONTENT_LIST_PATH}/${id}`;

export const MOCK_CONTENT_NOT_FOUND_RESULT = {
  outcome: ACTION_OUTCOME.REFUSED,
  reason: CONTENT_DOCUMENT_REFUSAL.NOT_FOUND,
};

export const MOCK_CONTENT_PERMANENT_RESULT = {
  outcome: ACTION_OUTCOME.REFUSED,
  reason: CONTENT_DOCUMENT_REFUSAL.PERMANENT,
};

export const mockContentListTarget = (
  overrides: Partial<TContentListTarget> = {},
): TContentListTarget => ({
  tenantId: MOCK_TENANT_ID,
  section: CONTENT_SECTION.LINKS,
  listPath: MOCK_CONTENT_LIST_PATH,
  ...overrides,
});

export const mockContentListQuery = (
  overrides: Partial<TContentListQuery> = {},
): TContentListQuery => ({
  status: CONTENT_LIST_STATUS.ALL,
  search: '',
  page: 1,
  ...overrides,
});

export const mockContentListEntry = (
  overrides: Partial<TContentListRow> = {},
): TContentListRow => ({
  id: MOCK_CONTENT_DOCUMENT_ID,
  type: MOCK_LINK_TYPE_NAME,
  title: MOCK_LINK_TITLE,
  status: CONTENT_DOCUMENT_STATUS.DRAFT,
  languages: [LOCALE_ISO_CODES.EN],
  missingLanguages: [],
  updatedAt: contentListFaker.date.past(),
  createdAt: contentListFaker.date.past(),
  updatedByName: undefined,
  values: undefined,
  href: mockContentDocumentHref(),
  ...overrides,
});

export const mockContentListPage = (
  overrides: Partial<TContentListPage> = {},
): TContentListPage => ({
  rows: [mockContentListEntry()],
  status: CONTENT_LIST_STATUS.ALL,
  counts: {
    ALL: 1,
    PUBLISHED: 0,
    DRAFT: 1,
    CHANGED: 0,
    SCHEDULED: 0,
    UNTRANSLATED: 0,
  },
  total: 1,
  sectionTotal: 1,
  page: 1,
  totalPages: 1,
  translationLanguage: undefined,
  isMultilingual: true,
  ...overrides,
});

export const mockContentListRow = (
  overrides: Partial<TContentListRowWithValues> = {},
): TContentListRowWithValues => ({
  id: MOCK_CONTENT_DOCUMENT_ID,
  type: MOCK_LINK_TYPE_NAME,
  language: undefined,
  title: MOCK_LINK_TITLE,
  hasDraft: true,
  hasPublished: false,
  updatedAt: contentListFaker.date.past(),
  createdAt: contentListFaker.date.past(),
  updatedByName: undefined,
  translationGroupId: undefined,
  values: undefined,
  missingLanguages: undefined,
  ...overrides,
});

export const MOCK_POSTS_LIST_TARGET = mockContentListTarget({
  section: CONTENT_SECTION.POSTS,
});

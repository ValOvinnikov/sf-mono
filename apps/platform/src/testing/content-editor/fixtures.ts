import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { CONTENT_LIST_STATUS } from '@platform/constants/content-list';
import { createMockFaker } from '@platform/testing/mock-faker';
import type { TContentListPage } from '@platform/utils/content-list-page/content-list-page';
import type { TContentListQuery } from '@platform/utils/content-list-query/content-list-query';
import type { TContentListRow } from '@platform/utils/content-list-row/content-list-row';
import {
  LINK_TYPE,
  LOCALE_ISO_CODES,
  PERSON_TYPE,
} from '@shinefold/config/constants';
import type { TContentModelContext } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import type { TContentListRowWithValues } from '@shinefold/db/queries/content-documents/list-content-document-rows/list-content-document-rows';

const contentEditorFaker = createMockFaker(8412);

export const MOCK_CONTENT_DOCUMENT_ID = contentEditorFaker.string.uuid();
export const MOCK_LINK_TITLE = contentEditorFaker.lorem.words(2);
export const MOCK_LINK_LABEL = contentEditorFaker.lorem.words(3);
export const MOCK_LINK_URL = contentEditorFaker.internet.url();
const MOCK_PERSON_NAME = contentEditorFaker.person.fullName();
export const MOCK_LINK_TYPE_NAME = 'link';
export const MOCK_ARCHIVED_NOTICE_ID = contentEditorFaker.string.alpha(8);

export const MOCK_CONTENT_MODEL_CONTEXT: TContentModelContext = {
  defaultLanguage: LOCALE_ISO_CODES.EN,
  liveLanguages: [LOCALE_ISO_CODES.EN],
  entitledModulePacks: [],
  enabledCapabilities: [],
  canLinkPlatformPlans: false,
};

export const mockLocalizedString = (value: string) => [
  {
    _key: LOCALE_ISO_CODES.EN,
    _type: 'internationalizedArrayStringValue',
    language: LOCALE_ISO_CODES.EN,
    value,
  },
];

export const mockLinkDocument = (
  overrides: Partial<TContentDocument> = {},
): TContentDocument => ({
  _id: MOCK_CONTENT_DOCUMENT_ID,
  _type: MOCK_LINK_TYPE_NAME,
  title: MOCK_LINK_TITLE,
  label: mockLocalizedString(MOCK_LINK_LABEL),
  linkType: LINK_TYPE.INTERNAL,
  ...overrides,
});

export const mockFeatureDocument = (): TContentDocument => ({
  _id: MOCK_CONTENT_DOCUMENT_ID,
  _type: 'block_feature',
  title: MOCK_LINK_TITLE,
});

export const mockPersonDocument = (): TContentDocument => ({
  _id: MOCK_CONTENT_DOCUMENT_ID,
  _type: PERSON_TYPE,
  name: MOCK_PERSON_NAME,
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
  updatedAt: contentEditorFaker.date.past(),
  translationGroupId: undefined,
  values: undefined,
  missingLanguages: undefined,
  ...overrides,
});

export const MOCK_CONTENT_LIST_PATH = '/dashboard/content/links';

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
  updatedAt: contentEditorFaker.date.past(),
  href: `${MOCK_CONTENT_LIST_PATH}/${MOCK_CONTENT_DOCUMENT_ID}`,
  ...overrides,
});

export const mockContentListPage = (
  overrides: Partial<TContentListPage> = {},
): TContentListPage => ({
  rows: [mockContentListEntry()],
  counts: { ALL: 1, PUBLISHED: 0, DRAFT: 1, CHANGED: 0 },
  total: 1,
  page: 1,
  totalPages: 1,
  ...overrides,
});

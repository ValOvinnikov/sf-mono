import type { TPageTreeInitial } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-browser/use-page-tree-browser';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { CONTENT_LIST_STATUS } from '@platform/constants/content-list';
import {
  ADDED_PAGE_TYPE,
  PAGE_TREE_GROUP,
} from '@platform/constants/page-tree';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import type {
  TPageTreeRow,
  TPageTreeTarget,
  TPageTreeViewTarget,
} from '@platform/utils/page-tree/page-tree';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TPageListRow } from '@shinefold/db/queries/content-documents/list-page-rows';

const pageTreeFaker = createMockFaker(8479);

export const MOCK_ADDED_PAGE_TITLE = pageTreeFaker.lorem.word();
export const MOCK_SECOND_ADDED_PAGE_TITLE = pageTreeFaker.lorem.word();
export const MOCK_GUIDE_PAGE_TITLE = pageTreeFaker.lorem.word();
export const MOCK_SUB_PAGE_TITLE = pageTreeFaker.lorem.word();
export const MOCK_TITLE_LOWERCASE_FIRST = 'alpha';
export const MOCK_TITLE_CAPITAL_SECOND = 'Beta';
export const MOCK_TITLE_THIRD = 'Gamma';
export const MOCK_DEEP_PAGE_TITLE = pageTreeFaker.lorem.words(2);
export const MOCK_FIXED_PAGE_ADDRESS = `/${pageTreeFaker.lorem.slug(1)}`;
export const MOCK_INDEX_PAGE_ADDRESS = `/${pageTreeFaker.lorem.slug(2)}`;

export const MOCK_PAGE_TREE_PATH = '/dashboard/content/pages';
export const MOCK_PAGE_REVISION = 3;

export const mockPageId = () => pageTreeFaker.string.uuid();

export const mockPageHref = (id: string) => `${MOCK_PAGE_TREE_PATH}/${id}`;

export const MOCK_CONTENT_LANGUAGES = {
  defaultLanguage: LOCALE_ISO_CODES.EN,
  languages: [LOCALE_ISO_CODES.EN],
};

export const mockPageTreeTarget = (
  overrides: Partial<TPageTreeTarget> = {},
): TPageTreeTarget => ({
  tenantId: MOCK_TENANT_ID,
  listPath: MOCK_PAGE_TREE_PATH,
  isArchived: false,
  ...overrides,
});

export const mockPageTreeViewTarget = (
  overrides: Partial<TPageTreeViewTarget> = {},
): TPageTreeViewTarget => ({
  ...mockPageTreeTarget(),
  hasLanguages: true,
  ...overrides,
});

export const mockPageListRow = (
  overrides: Partial<TPageListRow> = {},
): TPageListRow => ({
  id: mockPageId(),
  type: ADDED_PAGE_TYPE,
  language: LOCALE_ISO_CODES.EN,
  title: pageTreeFaker.lorem.words(2),
  hasDraft: false,
  hasPublished: true,
  updatedAt: pageTreeFaker.date.past(),
  translationGroupId: undefined,
  revision: MOCK_PAGE_REVISION,
  parentId: undefined,
  slug: pageTreeFaker.lorem.slug(1),
  orderRank: undefined,
  templateId: undefined,
  taxonomyId: undefined,
  hasSectionNavigation: false,
  ...overrides,
});

export const mockPageTreeRow = (
  overrides: Partial<TPageTreeRow> = {},
): TPageTreeRow => {
  const id = overrides.id ?? mockPageId();

  return {
    id,
    type: ADDED_PAGE_TYPE,
    title: pageTreeFaker.lorem.words(2),
    href: mockPageHref(id),
    address: undefined,
    status: CONTENT_DOCUMENT_STATUS.PUBLISHED,
    languages: [LOCALE_ISO_CODES.EN],
    missingLanguages: [],
    language: LOCALE_ISO_CODES.EN,
    revision: MOCK_PAGE_REVISION,
    updatedAt: pageTreeFaker.date.past(),
    parentId: null,
    isGuide: false,
    children: [],
    ...overrides,
  };
};

export const mockPageTreeInitial = (
  overrides: Partial<TPageTreeInitial> = {},
): TPageTreeInitial => ({
  group: PAGE_TREE_GROUP.ADDED,
  status: CONTENT_LIST_STATUS.ALL,
  ...overrides,
});

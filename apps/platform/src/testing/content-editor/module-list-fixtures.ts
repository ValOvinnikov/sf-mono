import { MODULE_LIST_FILTER } from '@platform/constants/module-list';
import type { TModuleListPage } from '@platform/utils/module-list-page/module-list-page';
import type { TModuleListQuery } from '@platform/utils/module-list-query/module-list-query';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { mapToObj, values } from 'remeda';

const moduleListFaker = createMockFaker(84850);

export const MOCK_MODULE_LIST_PATH = '/dashboard/content/modules';
export const MOCK_MODULE_TITLE = moduleListFaker.lorem.words(2);

export const mockModuleListQuery = (
  overrides: Partial<TModuleListQuery> = {},
): TModuleListQuery => ({
  filter: MODULE_LIST_FILTER.ALL,
  search: '',
  ...overrides,
});

export const mockModuleListPage = (
  overrides: Partial<TModuleListPage> = {},
): TModuleListPage => ({
  groups: [],
  filter: MODULE_LIST_FILTER.ALL,
  counts: mapToObj(values(MODULE_LIST_FILTER), (filter) => [filter, 0]),
  sectionTotal: 0,
  translationLanguage: undefined,
  isMultilingual: false,
  ...overrides,
});

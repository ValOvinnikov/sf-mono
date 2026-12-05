import { MODULE_USAGE } from '@platform/constants/module-list';
import type { TModuleListQuery } from '@platform/utils/module-list-query/module-list-query';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

const moduleListFaker = createMockFaker(84850);

export const MOCK_MODULE_LIST_PATH = '/dashboard/content/modules';
export const MOCK_MODULE_TITLE = moduleListFaker.lorem.words(2);

export const mockModuleListQuery = (
  overrides: Partial<TModuleListQuery> = {},
): TModuleListQuery => ({ usage: MODULE_USAGE.ALL, search: '', ...overrides });

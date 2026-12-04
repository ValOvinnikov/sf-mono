import { MOCK_POST_LIST_PAGE_SIZE } from '@shinefold/service/testing/modules/post-list/fixtures';

export const MOCK_LIST_MODULE_ID = 'list-1';

export function mockListModuleRefs() {
  return [{ _ref: MOCK_LIST_MODULE_ID }];
}

export function mockListModulePageSize() {
  return { _id: MOCK_LIST_MODULE_ID, pageSize: MOCK_POST_LIST_PAGE_SIZE };
}

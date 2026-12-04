import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  contentListPageCases,
  MOCK_LIST_SEARCH_PARAMS,
  MOCK_LIST_TENANT,
} from '@platform/testing/content-editor/content-list-page-cases';
import { customRenderAsync } from '@platform/testing/custom-render';
import { adminRoutes } from '@platform/utils/routes/routes';

import TenantContentListPage from './page';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/load-content-list');
vi.mock('@platform/server/content/load-author-prompt');
vi.mock('@platform/server/content-editor/load-content-trash');

describe(`<${TenantContentListPage.name}/>`, () => {
  contentListPageCases({
    gate: vi.mocked(requireContentEditor),
    listPath: adminRoutes.tenantContent(
      MOCK_LIST_TENANT.id,
      CONTENT_SECTION.LINKS,
    ),
    trashPath: adminRoutes.tenantContent(
      MOCK_LIST_TENANT.id,
      CONTENT_SECTION.TRASH,
    ),
    morePath: adminRoutes.tenantContent(
      MOCK_LIST_TENANT.id,
      CONTENT_SECTION.MORE,
    ),
    setup: (section = CONTENT_SECTION.LINKS) =>
      customRenderAsync(TenantContentListPage, {
        params: Promise.resolve({ tenantId: MOCK_LIST_TENANT.id, section }),
        searchParams: Promise.resolve(MOCK_LIST_SEARCH_PARAMS),
      })(),
  });
});

import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import {
  contentListPageCases,
  MOCK_LIST_SEARCH_PARAMS,
} from '@platform/testing/content-editor/content-list-page-cases';
import { customRenderAsync } from '@platform/testing/custom-render';
import { adminRoutes } from '@platform/utils/routes/routes';

import DashboardContentListPage from './page';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/load-content-list');
vi.mock('@platform/server/content/load-author-prompt');
vi.mock('@platform/server/content-editor/load-content-trash');

describe(`<${DashboardContentListPage.name}/>`, () => {
  contentListPageCases({
    gate: vi.mocked(requireDashboardContentEditor),
    listPath: adminRoutes.dashboardContent(CONTENT_SECTION.LINKS),
    trashPath: adminRoutes.dashboardContent(CONTENT_SECTION.TRASH),
    morePath: adminRoutes.dashboardContent(CONTENT_SECTION.MORE),
    setup: (section = CONTENT_SECTION.LINKS) =>
      customRenderAsync(DashboardContentListPage, {
        params: Promise.resolve({ section }),
        searchParams: Promise.resolve(MOCK_LIST_SEARCH_PARAMS),
      })(),
  });
});

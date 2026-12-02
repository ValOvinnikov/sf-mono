import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import {
  contentListPageCases,
  MOCK_LIST_SEARCH_PARAMS,
} from '@platform/testing/content-editor/content-list-page-cases';
import { customRenderAsync } from '@platform/testing/custom-render';
import { adminRoutes } from '@platform/utils/routes/routes';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import DashboardContentListPage from './page';

vi.mock('@platform/server/auth/require-content-editor', () => ({
  requireDashboardContentEditor: vi.fn(),
}));
vi.mock('@platform/server/content-editor/load-content-list');
vi.mock('next-intl/server', () => ({
  getLocale: vi.fn(async () => LOCALE_ISO_CODES.EN),
}));

describe(`<${DashboardContentListPage.name}/>`, () => {
  contentListPageCases({
    gate: vi.mocked(requireDashboardContentEditor),
    listPath: adminRoutes.dashboardContent(CONTENT_SECTION.LINKS),
    setup: (section = CONTENT_SECTION.LINKS) =>
      customRenderAsync(DashboardContentListPage, {
        params: Promise.resolve({ section }),
        searchParams: Promise.resolve(MOCK_LIST_SEARCH_PARAMS),
      })(),
  });
});

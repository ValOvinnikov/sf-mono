import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_SECTION,
  SITE_DETAILS_DOCUMENT_ID,
} from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { loadContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import {
  MOCK_CONTENT_MODEL_CONTEXT,
  MOCK_CONTENT_REVISION,
} from '@platform/testing/content-editor/fixtures';
import { customRenderAsync } from '@platform/testing/custom-render';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import { mockReadyTenant } from '@platform/testing/tenants/fixtures';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';

import TenantSiteDetailsPage from './page';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/load-content-editor-document');
vi.mock('@platform/server/content-editor/load-site-currency');
vi.mock('@platform/server/content-editor/build-content-model-context', () => ({
  buildContentModelContext: vi.fn(async () => MOCK_CONTENT_MODEL_CONTEXT),
}));

const MOCK_TENANT = mockReadyTenant();

const setup = customRenderAsync(TenantSiteDetailsPage, {
  params: Promise.resolve({ tenantId: MOCK_TENANT.id }),
});

describe(`<${TenantSiteDetailsPage.name}/>`, () => {
  it('404s whoever the content gate turns away', async () => {
    vi.mocked(requireContentEditor).mockRejectedValueOnce(
      new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND),
    );

    await expect(setup()).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND);
  });

  it('opens the site’s details document', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockMembershipContext(MOCK_TENANT),
    );
    vi.mocked(loadContentEditorDocument).mockResolvedValueOnce({
      document: { _id: SITE_DETAILS_DOCUMENT_ID, _type: 'settings_site' },
      revision: MOCK_CONTENT_REVISION,
      status: CONTENT_DOCUMENT_STATUS.PUBLISHED,
    });

    await setup();

    expect(loadContentEditorDocument).toHaveBeenCalledWith(
      MOCK_TENANT.id,
      CONTENT_SECTION.SITE_DETAILS,
      SITE_DETAILS_DOCUMENT_ID,
    );
  });
});

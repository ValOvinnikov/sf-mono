import { MOCK_WEB_APP_URL } from '@platform/testing/env/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { stubWebRevalidateFetch } from '@platform/testing/web-revalidate/stub-web-revalidate-fetch';

import { revalidateSiteConfig } from './revalidate-site-config';

vi.mock('@platform/utils/env/env');

describe(revalidateSiteConfig, () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    stubWebRevalidateFetch(fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('POSTs the tenant id to the site config revalidate route', async () => {
    await revalidateSiteConfig(MOCK_TENANT_ID);

    const [url, requestInit] = fetchMock.mock.calls[0] ?? [];

    expect(url).toEqual(
      new URL(`${MOCK_WEB_APP_URL}/api/revalidate-site-config`),
    );
    expect(requestInit?.body).toBe(
      JSON.stringify({ tenantId: MOCK_TENANT_ID }),
    );
  });
});

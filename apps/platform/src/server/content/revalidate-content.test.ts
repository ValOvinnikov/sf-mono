import { mockLinkDocument } from '@platform/testing/content-editor/fixtures';
import { MOCK_WEB_APP_URL } from '@platform/testing/env/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { stubWebRevalidateFetch } from '@platform/testing/web-revalidate/stub-web-revalidate-fetch';
import { SANITY_WEBHOOK_OPERATION } from '@shinefold/config/constants';

import { revalidateContent } from './revalidate-content';

vi.mock('@platform/utils/env/env');

describe(revalidateContent, () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    stubWebRevalidateFetch(fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('POSTs the change to the content revalidate route', async () => {
    const change = {
      tenantId: MOCK_TENANT_ID,
      operation: SANITY_WEBHOOK_OPERATION.DELETE,
      before: mockLinkDocument(),
      after: null,
    };

    await revalidateContent(change);

    const [url, requestInit] = fetchMock.mock.calls[0] ?? [];

    expect(url).toEqual(new URL(`${MOCK_WEB_APP_URL}/api/revalidate-content`));
    expect(requestInit?.body).toBe(JSON.stringify(change));
  });
});

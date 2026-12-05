import { MOCK_OTHER_REDIRECT_SOURCE } from '@platform/testing/content-editor/landing-redirect-fixtures';
import { mockRedirectDocument } from '@platform/testing/content-editor/redirect-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { SANITY_WEBHOOK_OPERATION } from '@shinefold/config/constants';
import { REDIRECT_DESTINATION_FIELD } from '@shinefold/config/content-model';

import { revalidateContent } from './revalidate-content';
import { revalidatePublished } from './revalidate-published';

vi.mock('@platform/utils/env/env');
vi.mock('./revalidate-content');

const MOCK_BEFORE = mockRedirectDocument();
const MOCK_AFTER = mockRedirectDocument({
  [REDIRECT_DESTINATION_FIELD]: MOCK_OTHER_REDIRECT_SOURCE,
});

describe(revalidatePublished, () => {
  it.each([
    [SANITY_WEBHOOK_OPERATION.CREATE, undefined, MOCK_AFTER],
    [SANITY_WEBHOOK_OPERATION.UPDATE, MOCK_BEFORE, MOCK_AFTER],
    [SANITY_WEBHOOK_OPERATION.DELETE, MOCK_BEFORE, undefined],
  ])('tells the site about a %s', async (operation, before, after) => {
    await revalidatePublished(MOCK_TENANT_ID, { before, after });

    expect(revalidateContent).toHaveBeenCalledExactlyOnceWith({
      tenantId: MOCK_TENANT_ID,
      operation,
      before: before ?? null,
      after: after ?? null,
    });
  });
});

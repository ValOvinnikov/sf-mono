import { faker } from '@faker-js/faker';
import type { TMaybeUndefined } from '@shinefold/config';
import type { TTenantContentContext } from '@shinefold/service';
import { okResult } from '@shinefold/utils';
import { hasStoredPostTakeaways } from '@web/server/skim/has-stored-post-takeaways/has-stored-post-takeaways';
import type { TTenantWriteContext } from '@web/server/tenant/tenant-sanity-context/tenant-sanity-context';
import { hasPostTakeawaysMock } from '@web/testing/server/skim/skim-service';
import {
  MOCK_TENANT_ID,
  MOCK_TENANT_SANITY_CONTEXT,
  MOCK_TENANT_STORE_CONTEXT,
} from '@web/testing/shared/tenant/fixtures';

import { hasExistingTakeaways } from './has-existing-takeaways';

vi.mock(
  '@shinefold/service',
  () => import('@web/testing/server/skim/skim-service'),
);
vi.mock(
  '@web/server/skim/has-stored-post-takeaways/has-stored-post-takeaways',
  () => ({ hasStoredPostTakeaways: vi.fn() }),
);

faker.seed(84952);

const MOCK_POST_ID = faker.string.uuid();

const writeContext = (
  tenant: TMaybeUndefined<TTenantContentContext>,
): TTenantWriteContext => ({
  tenant,
  tenantId: MOCK_TENANT_ID,
  isActive: true,
});

describe(hasExistingTakeaways, () => {
  it("reads a store tenant's summary from the store", async () => {
    vi.mocked(hasStoredPostTakeaways).mockResolvedValue(true);

    const result = await hasExistingTakeaways(
      MOCK_POST_ID,
      writeContext(MOCK_TENANT_STORE_CONTEXT),
    );

    expect(result).toEqual(okResult(true));
    expect(hasStoredPostTakeaways).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      MOCK_POST_ID,
    );
    expect(hasPostTakeawaysMock).not.toHaveBeenCalled();
  });

  it("reads a Sanity tenant's summary through the service", async () => {
    hasPostTakeawaysMock.mockResolvedValue(okResult(true));

    const result = await hasExistingTakeaways(
      MOCK_POST_ID,
      writeContext(MOCK_TENANT_SANITY_CONTEXT),
    );

    expect(result).toEqual(okResult(true));
    expect(hasPostTakeawaysMock).toHaveBeenCalledWith(
      MOCK_POST_ID,
      MOCK_TENANT_SANITY_CONTEXT,
    );
    expect(hasStoredPostTakeaways).not.toHaveBeenCalled();
  });

  it('finds nothing without write credentials', async () => {
    await expect(
      hasExistingTakeaways(MOCK_POST_ID, writeContext(undefined)),
    ).resolves.toEqual(okResult(false));
  });
});

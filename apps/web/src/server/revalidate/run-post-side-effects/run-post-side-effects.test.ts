import { faker } from '@faker-js/faker';
import type { TMaybeUndefined } from '@shinefold/config';
import { SANITY_WEBHOOK_OPERATION } from '@shinefold/config/constants';
import type { TTenantContentContext } from '@shinefold/service';
import { mockStoreTenant } from '@shinefold/service/testing/store/fixtures';
import { POST_TYPE } from '@web/server/revalidate/derive-revalidate-paths/derive-revalidate-paths';
import { removeDeletedPostBookmarks } from '@web/server/revalidate/remove-deleted-post-bookmarks/remove-deleted-post-bookmarks';
import { schedulePostPurge } from '@web/server/revalidate/schedule-post-purge/schedule-post-purge';
import { stampFirstPostPublished } from '@web/server/revalidate/stamp-first-post-published/stamp-first-post-published';
import { startNewsletterPostSend } from '@web/server/revalidate/start-newsletter-post-send/start-newsletter-post-send';
import { startSkimGeneration } from '@web/server/revalidate/start-skim-generation/start-skim-generation';
import {
  MOCK_TENANT_ID,
  MOCK_TENANT_SANITY_CONTEXT,
} from '@web/testing/shared/tenant/fixtures';

import { runPostSideEffects } from './run-post-side-effects';

vi.mock('@shinefold/db', () => ({ queries: {} }));
vi.mock(
  '@web/server/revalidate/remove-deleted-post-bookmarks/remove-deleted-post-bookmarks',
  () => ({ removeDeletedPostBookmarks: vi.fn() }),
);
vi.mock(
  '@web/server/revalidate/stamp-first-post-published/stamp-first-post-published',
  () => ({ stampFirstPostPublished: vi.fn() }),
);
vi.mock(
  '@web/server/revalidate/start-newsletter-post-send/start-newsletter-post-send',
  () => ({ startNewsletterPostSend: vi.fn() }),
);
vi.mock(
  '@web/server/revalidate/schedule-post-purge/schedule-post-purge',
  () => ({ schedulePostPurge: vi.fn() }),
);
vi.mock(
  '@web/server/revalidate/start-skim-generation/start-skim-generation',
  () => ({ startSkimGeneration: vi.fn() }),
);

faker.seed(8361);

type TTenantCase = {
  case: string;
  tenant: TMaybeUndefined<TTenantContentContext>;
};

const MOCK_BOOKMARKS_REMOVED = faker.number.int({ min: 2, max: 9 });
const MOCK_STORE_CONTEXT = mockStoreTenant({}, { tenantId: MOCK_TENANT_ID });
const SANITY_TENANT_CASE: TTenantCase = {
  case: 'a Sanity tenant',
  tenant: MOCK_TENANT_SANITY_CONTEXT,
};

const MOCK_EVENT = {
  operation: SANITY_WEBHOOK_OPERATION.CREATE,
  type: POST_TYPE,
  id: faker.string.uuid(),
  tenantId: MOCK_TENANT_ID,
};

describe(runPostSideEffects, () => {
  beforeEach(() => {
    vi.mocked(removeDeletedPostBookmarks).mockResolvedValue(
      MOCK_BOOKMARKS_REMOVED,
    );
  });

  it.each<TTenantCase>([
    SANITY_TENANT_CASE,
    { case: 'a store tenant', tenant: MOCK_STORE_CONTEXT },
  ])(
    "hands the event and the tenant's context to every publish handler for $case",
    async ({ tenant }) => {
      const bookmarksRemoved = await runPostSideEffects({
        ...MOCK_EVENT,
        tenant,
      });

      expect(bookmarksRemoved).toBe(MOCK_BOOKMARKS_REMOVED);
      expect(removeDeletedPostBookmarks).toHaveBeenCalledWith(MOCK_EVENT);
      expect(stampFirstPostPublished).toHaveBeenCalledWith(MOCK_EVENT);
      expect(startNewsletterPostSend).toHaveBeenCalledWith(MOCK_EVENT);
      expect(schedulePostPurge).toHaveBeenCalledWith({ ...MOCK_EVENT, tenant });
    },
  );

  it.each<TTenantCase>([
    SANITY_TENANT_CASE,
    { case: 'an unresolved tenant context', tenant: undefined },
  ])('starts summary generation for $case', async ({ tenant }) => {
    await runPostSideEffects({ ...MOCK_EVENT, tenant });

    expect(startSkimGeneration).toHaveBeenCalledWith({ ...MOCK_EVENT, tenant });
  });

  it('starts no summary generation for a store tenant', async () => {
    await runPostSideEffects({ ...MOCK_EVENT, tenant: MOCK_STORE_CONTEXT });

    expect(startSkimGeneration).not.toHaveBeenCalled();
  });
});

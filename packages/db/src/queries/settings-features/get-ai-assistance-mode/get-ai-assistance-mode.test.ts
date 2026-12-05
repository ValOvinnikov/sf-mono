import { AI_ASSISTANCE_MODE } from '@shinefold/config/constants';
import * as schema from '@shinefold/db/schema';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { getAiAssistanceMode } from './get-ai-assistance-mode';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.settingsFeatures);
});

describe(getAiAssistanceMode, () => {
  it('reads on request for a site with no settings row', async () => {
    expect(await getAiAssistanceMode(tenant().id)).toBe(
      AI_ASSISTANCE_MODE.ON_REQUEST,
    );
  });

  it('reads the stored mode', async () => {
    await db().insert(schema.settingsFeatures).values({
      tenantId: tenant().id,
      aiAssistanceMode: AI_ASSISTANCE_MODE.OFF,
    });

    expect(await getAiAssistanceMode(tenant().id)).toBe(AI_ASSISTANCE_MODE.OFF);
  });

  it("ignores another tenant's mode", async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await db().insert(schema.settingsFeatures).values({
      tenantId: otherTenantId,
      aiAssistanceMode: AI_ASSISTANCE_MODE.OFF,
    });

    expect(await getAiAssistanceMode(tenant().id)).toBe(
      AI_ASSISTANCE_MODE.ON_REQUEST,
    );
  });
});

import { claimAiAssists } from '@shinefold/db/queries/ai-assists/claim-ai-assists';
import * as schema from '@shinefold/db/schema';
import {
  insertTestAiAssistCount,
  MOCK_LAST_MONTH,
} from '@shinefold/db/testing/ai-assists/fixtures';
import { useFrozenClock } from '@shinefold/db/testing/frozen-clock';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { countAiAssistsThisMonth } from './count-ai-assists-this-month';

vi.mock('@shinefold/db/client');

const MOCK_USED_COUNT = 3;
const LAST_INSTANT_OF_MONTH = new Date('2026-10-31T23:59:59.999Z');
const FIRST_INSTANT_OF_NEXT_MONTH = new Date('2026-11-01T00:00:00.000Z');

const db = useQueryTestDb();
const tenant = useTestTenant(db);
useFrozenClock();

afterEach(async () => {
  await db().delete(schema.aiAssistCounts);
});

describe(countAiAssistsThisMonth, () => {
  let tenantId: string;

  beforeEach(() => {
    ({ id: tenantId } = tenant());
  });

  it('reads zero for a site with no assists used', async () => {
    expect(await countAiAssistsThisMonth(tenantId)).toBe(0);
  });

  it("reads this month's assists", async () => {
    await insertTestAiAssistCount(db(), tenantId, MOCK_USED_COUNT);

    expect(await countAiAssistsThisMonth(tenantId)).toBe(MOCK_USED_COUNT);
  });

  it("reads zero when the only assists are last month's", async () => {
    await insertTestAiAssistCount(
      db(),
      tenantId,
      MOCK_USED_COUNT,
      MOCK_LAST_MONTH,
    );

    expect(await countAiAssistsThisMonth(tenantId)).toBe(0);
  });

  it('counts a claim until the month the claim used ends', async () => {
    await claimAiAssists(tenantId, 1);

    vi.setSystemTime(LAST_INSTANT_OF_MONTH);
    expect(await countAiAssistsThisMonth(tenantId)).toBe(1);

    vi.setSystemTime(FIRST_INSTANT_OF_NEXT_MONTH);
    expect(await countAiAssistsThisMonth(tenantId)).toBe(0);
  });
});

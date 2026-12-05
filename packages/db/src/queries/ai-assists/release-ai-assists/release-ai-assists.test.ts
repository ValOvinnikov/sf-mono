import * as schema from '@shinefold/db/schema';
import {
  insertTestAiAssistCount,
  MOCK_THIS_MONTH,
  readAiAssistCounts,
} from '@shinefold/db/testing/ai-assists/fixtures';
import { useFrozenClock } from '@shinefold/db/testing/frozen-clock';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { releaseAiAssists } from './release-ai-assists';

vi.mock('@shinefold/db/client');

const MOCK_USED_COUNT = 5;
const MOCK_ASSISTS = 3;

const db = useQueryTestDb();
const tenant = useTestTenant(db);
useFrozenClock();

afterEach(async () => {
  await db().delete(schema.aiAssistCounts);
});

describe(releaseAiAssists, () => {
  let tenantId: string;

  beforeEach(() => {
    ({ id: tenantId } = tenant());
  });

  it("gives the claim's assists back to the month", async () => {
    await insertTestAiAssistCount(db(), tenantId, MOCK_USED_COUNT);

    await releaseAiAssists({
      tenantId,
      month: MOCK_THIS_MONTH,
      assists: MOCK_ASSISTS,
    });

    const [row] = await readAiAssistCounts(db());
    expect(row?.count).toBe(MOCK_USED_COUNT - MOCK_ASSISTS);
  });

  it('never takes the count below zero', async () => {
    await insertTestAiAssistCount(db(), tenantId, 1);

    await releaseAiAssists({
      tenantId,
      month: MOCK_THIS_MONTH,
      assists: MOCK_ASSISTS,
    });

    const [row] = await readAiAssistCounts(db());
    expect(row?.count).toBe(0);
  });
});

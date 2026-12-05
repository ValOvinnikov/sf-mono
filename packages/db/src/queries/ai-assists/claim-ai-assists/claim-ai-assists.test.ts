import { TENANT_PLAN } from '@shinefold/config/constants';
import { DAY_MS, PLAN_ENTITLEMENTS } from '@shinefold/db/constants';
import * as schema from '@shinefold/db/schema';
import {
  insertTestAiAssistCount,
  MOCK_THIS_MONTH,
  readAiAssistCounts,
} from '@shinefold/db/testing/ai-assists/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { MOCK_NOW, useFrozenClock } from '@shinefold/db/testing/frozen-clock';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import {
  patchTestTenant,
  useTestTenant,
} from '@shinefold/db/testing/test-tenant';

import { claimAiAssists } from './claim-ai-assists';

vi.mock('@shinefold/db/client');

const FREE_ALLOWANCE = PLAN_ENTITLEMENTS[TENANT_PLAN.FREE].aiAssistsPerMonth;
const GROWTH_ALLOWANCE =
  PLAN_ENTITLEMENTS[TENANT_PLAN.GROWTH].aiAssistsPerMonth;
const DAYS_TO_NEXT_MONTH = 31;
const MOCK_ASSISTS = 3;
const MOCK_FRACTIONAL_ASSISTS = 1.5;

const db = useQueryTestDb();
const tenant = useTestTenant(db, { plan: TENANT_PLAN.FREE });
useFrozenClock();

afterEach(async () => {
  await db().delete(schema.aiAssistCounts);
});

describe(claimAiAssists, () => {
  let tenantId: string;

  beforeEach(() => {
    ({ id: tenantId } = tenant());
  });

  it('claims one assist for this month and counts it', async () => {
    const claim = await claimAiAssists(tenantId, 1);

    expect(claim).toEqual({ tenantId, month: MOCK_THIS_MONTH, assists: 1 });
    expect(await readAiAssistCounts(db())).toEqual([
      { tenantId, month: MOCK_THIS_MONTH, count: 1 },
    ]);
  });

  it('claims several assists in one request', async () => {
    await insertTestAiAssistCount(db(), tenantId, 1);

    const claim = await claimAiAssists(tenantId, MOCK_ASSISTS);

    expect(claim).toEqual({
      tenantId,
      month: MOCK_THIS_MONTH,
      assists: MOCK_ASSISTS,
    });
    const [row] = await readAiAssistCounts(db());
    expect(row?.count).toBe(1 + MOCK_ASSISTS);
  });

  it.each([-MOCK_ASSISTS, 0, MOCK_FRACTIONAL_ASSISTS])(
    'refuses a claim of %s assists, leaving the count alone',
    async (assists) => {
      await insertTestAiAssistCount(db(), tenantId, MOCK_ASSISTS);

      await expect(claimAiAssists(tenantId, assists)).rejects.toThrow(
        RangeError,
      );
      const [row] = await readAiAssistCounts(db());
      expect(row?.count).toBe(MOCK_ASSISTS);
    },
  );

  describe('with one assist left', () => {
    beforeEach(async () => {
      await insertTestAiAssistCount(db(), tenantId, FREE_ALLOWANCE - 1);
    });

    it('grants exactly one of two claims racing for it', async () => {
      const claims = await Promise.all([
        claimAiAssists(tenantId, 1),
        claimAiAssists(tenantId, 1),
      ]);

      expect(claims.filter(Boolean)).toHaveLength(1);
      const [row] = await readAiAssistCounts(db());
      expect(row?.count).toBe(FREE_ALLOWANCE);
    });

    it('takes none for a claim of more assists than are left', async () => {
      const claim = await claimAiAssists(tenantId, MOCK_ASSISTS);

      expect(claim).toBeNull();
      const [row] = await readAiAssistCounts(db());
      expect(row?.count).toBe(FREE_ALLOWANCE - 1);
    });
  });

  it('takes none when a fresh month is asked for more than the whole allowance', async () => {
    const claim = await claimAiAssists(tenantId, FREE_ALLOWANCE + 1);

    expect(claim).toBeNull();
    const [row] = await readAiAssistCounts(db());
    expect(row?.count).toBe(0);
  });

  describe('once the Free allowance is used', () => {
    beforeEach(async () => {
      await insertTestAiAssistCount(db(), tenantId, FREE_ALLOWANCE);
    });

    it('refuses the claim, leaving the count alone', async () => {
      const claim = await claimAiAssists(tenantId, 1);

      expect(claim).toBeNull();
      const [row] = await readAiAssistCounts(db());
      expect(row?.count).toBe(FREE_ALLOWANCE);
    });

    it('allows the next claim as soon as the tenant upgrades', async () => {
      await patchTestTenant(db(), tenantId, { plan: TENANT_PLAN.GROWTH });

      const claim = await claimAiAssists(tenantId, 1);

      expect(claim).not.toBeNull();
    });

    it('starts a fresh allowance in the next calendar month', async () => {
      vi.setSystemTime(MOCK_NOW.getTime() + DAYS_TO_NEXT_MONTH * DAY_MS);

      const claim = await claimAiAssists(tenantId, 1);

      expect(claim).not.toBeNull();
      expect(claim?.month).not.toBe(MOCK_THIS_MONTH);
    });

    it("keeps another tenant's allowance apart", async () => {
      const { id: otherTenantId } = await insertTestTenant(db(), {
        plan: TENANT_PLAN.FREE,
      });

      const claim = await claimAiAssists(otherTenantId, 1);

      expect(claim).toEqual({
        tenantId: otherTenantId,
        month: MOCK_THIS_MONTH,
        assists: 1,
      });
    });
  });

  describe('on Growth', () => {
    beforeEach(async () => {
      await patchTestTenant(db(), tenantId, { plan: TENANT_PLAN.GROWTH });
    });

    it('refuses the next claim as soon as the tenant downgrades', async () => {
      await insertTestAiAssistCount(db(), tenantId, FREE_ALLOWANCE);
      await patchTestTenant(db(), tenantId, { plan: TENANT_PLAN.FREE });

      const claim = await claimAiAssists(tenantId, 1);

      expect(claim).toBeNull();
    });

    it('refuses once the Growth allowance is used', async () => {
      await insertTestAiAssistCount(db(), tenantId, GROWTH_ALLOWANCE);

      const claim = await claimAiAssists(tenantId, 1);

      expect(claim).toBeNull();
    });
  });
});

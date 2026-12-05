import type { TMaybeNull } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { PLAN_ENTITLEMENTS } from '@shinefold/db/constants';
import { aiAssistCounts } from '@shinefold/db/schema/ai-assist-counts';
import { tenants } from '@shinefold/db/schema/tenants';
import { utcMonthStartDay } from '@shinefold/utils/date';
import { and, eq, lte, type SQL, sql } from 'drizzle-orm';
import { entries } from 'remeda';

export type TAiAssistsClaim = {
  tenantId: string;
  month: string;
  assists: number;
};

function tenantMonthlyAllowance(tenantId: string): SQL<number> {
  const allowanceByPlan = entries(PLAN_ENTITLEMENTS).map(
    ([plan, { aiAssistsPerMonth }]) =>
      sql`WHEN ${plan} THEN ${aiAssistsPerMonth}::int`,
  );

  return sql<number>`(SELECT CASE ${tenants.plan}::text ${sql.join(allowanceByPlan, sql` `)} END FROM ${tenants} WHERE ${tenants.id} = ${tenantId})`;
}

export async function claimAiAssists(
  tenantId: string,
  assists: number,
): Promise<TMaybeNull<TAiAssistsClaim>> {
  if (!Number.isInteger(assists) || assists < 1) {
    throw new RangeError(
      `claimAiAssists: assists must be a positive whole number, got ${assists}.`,
    );
  }

  const db = getDb();
  const month = utcMonthStartDay(new Date());

  await db
    .insert(aiAssistCounts)
    .values({ tenantId, month, count: 0 })
    .onConflictDoNothing();

  const [claimed] = await db
    .update(aiAssistCounts)
    .set({ count: sql`${aiAssistCounts.count} + ${assists}` })
    .where(
      and(
        eq(aiAssistCounts.tenantId, tenantId),
        eq(aiAssistCounts.month, month),
        lte(
          sql`${aiAssistCounts.count} + ${assists}`,
          tenantMonthlyAllowance(tenantId),
        ),
      ),
    )
    .returning({ month: aiAssistCounts.month });

  return claimed ? { tenantId, month: claimed.month, assists } : null;
}

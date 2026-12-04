import { getDb } from '@shinefold/db/client';
import type { TAiAssistsClaim } from '@shinefold/db/queries/ai-assists/claim-ai-assists';
import { aiAssistCounts } from '@shinefold/db/schema/ai-assist-counts';
import { and, eq, sql } from 'drizzle-orm';

export async function releaseAiAssists({
  tenantId,
  month,
  assists,
}: TAiAssistsClaim): Promise<void> {
  await getDb()
    .update(aiAssistCounts)
    .set({ count: sql`GREATEST(${aiAssistCounts.count} - ${assists}, 0)` })
    .where(
      and(
        eq(aiAssistCounts.tenantId, tenantId),
        eq(aiAssistCounts.month, month),
      ),
    );
}

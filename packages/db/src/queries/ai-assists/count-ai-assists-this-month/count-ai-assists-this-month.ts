import { getDb } from '@shinefold/db/client';
import { aiAssistCounts } from '@shinefold/db/schema/ai-assist-counts';
import { utcMonthStartDay } from '@shinefold/utils/date';
import { and, eq } from 'drizzle-orm';

export async function countAiAssistsThisMonth(
  tenantId: string,
): Promise<number> {
  const [row] = await getDb()
    .select({ count: aiAssistCounts.count })
    .from(aiAssistCounts)
    .where(
      and(
        eq(aiAssistCounts.tenantId, tenantId),
        eq(aiAssistCounts.month, utcMonthStartDay(new Date())),
      ),
    );

  return row?.count ?? 0;
}

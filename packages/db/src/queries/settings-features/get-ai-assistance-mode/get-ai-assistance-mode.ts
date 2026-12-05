import type { TAiAssistanceMode } from '@shinefold/config/constants';
import { getDb } from '@shinefold/db/client';
import { DEFAULT_AI_ASSISTANCE_MODE } from '@shinefold/db/constants';
import { settingsFeatures } from '@shinefold/db/schema/settings-features';
import { eq } from 'drizzle-orm';

export async function getAiAssistanceMode(
  tenantId: string,
): Promise<TAiAssistanceMode> {
  const [row] = await getDb()
    .select({ mode: settingsFeatures.aiAssistanceMode })
    .from(settingsFeatures)
    .where(eq(settingsFeatures.tenantId, tenantId));

  return row?.mode ?? DEFAULT_AI_ASSISTANCE_MODE;
}

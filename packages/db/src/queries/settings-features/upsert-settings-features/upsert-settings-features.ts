import type { TAiAssistanceMode } from '@shinefold/config/constants';
import { getDb } from '@shinefold/db/client';
import { settingsFeatures } from '@shinefold/db/schema/settings-features';
import { isUndefined } from '@shinefold/utils/primitives';
import { omitBy } from 'remeda';

import type { TSettingsFeaturesResult } from '../get-settings-features';

// A field absent from the input is left untouched on UPDATE and takes its
// column default on a tenant's first INSERT, so one save never flips a field
// the caller didn't send.
export type TUpdateSettingsFeaturesInput = {
  readerAccountsEnabled?: boolean;
  commentsEnabled?: boolean;
  ratingsEnabled?: boolean;
  bookmarksEnabled?: boolean;
  newsletterEnabled?: boolean;
  analyticsEnabled?: boolean;
  consentBannerEnabled?: boolean;
  contactFormEnabled?: boolean;
  aiAssistanceMode?: TAiAssistanceMode;
};

export async function upsertSettingsFeatures(
  tenantId: string,
  input: TUpdateSettingsFeaturesInput,
): Promise<TSettingsFeaturesResult> {
  const db = getDb();
  const fields = omitBy(input, isUndefined);

  const [row] = await db
    .insert(settingsFeatures)
    .values({ tenantId, ...fields })
    .onConflictDoUpdate({
      target: settingsFeatures.tenantId,
      set: { ...fields, updatedAt: new Date() },
    })
    .returning();

  if (!row) {
    throw new Error(
      `upsertSettingsFeatures: upsert for tenant "${tenantId}" returned no row.`,
    );
  }

  return row;
}

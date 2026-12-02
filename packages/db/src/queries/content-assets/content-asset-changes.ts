import { contentAssets } from '@shinefold/db/schema/content-assets';
import { sql } from 'drizzle-orm';

export const CHANGED_ASSET_CTE = 'changed_asset';

// Overrides the column's `$onUpdate`: the share image and caches key on `updated_at`, so only a new file moves it.
export const KEPT_UPDATED_AT = { updatedAt: sql`${contentAssets.updatedAt}` };

import {
  buildStarterDocuments,
  type TStarterSiteType,
} from '@shinefold/config';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { MOCK_NOW } from '@worker/testing/clock/frozen-clock';

export function starterDocumentsFor(
  siteType: TStarterSiteType,
  tenant: TTenant,
) {
  return buildStarterDocuments({
    siteType,
    siteName: tenant.name,
    locale: tenant.locale,
    publishedAt: MOCK_NOW.toISOString(),
  });
}

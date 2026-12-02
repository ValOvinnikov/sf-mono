import {
  buildStarterDocuments,
  STARTER_DOCUMENT_IDS,
  type TStarterSiteType,
} from '@shinefold/config';
import type { TContentDocument } from '@shinefold/config/types';
import { CONTENT_COPY } from '@shinefold/db/constants';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { hasLength } from '@shinefold/utils/primitives';
import type { TSeedPostgresContentDeps } from '@worker/utils/step-deps/step-deps';
import { createStoreDocumentsIfMissing } from '@worker/utils/tenant-content/create-store-documents-if-missing';

function isSiteSettings({ _id }: TContentDocument): boolean {
  return _id === STARTER_DOCUMENT_IDS.SITE;
}

// `settings_site` is written last because it marks the tenant seeded, so a run that fails part-way writes the rest on retry.
export async function seedPostgresTenantContent(
  tenant: TTenant,
  siteType: TStarterSiteType,
  deps: TSeedPostgresContentDeps,
): Promise<void> {
  const { id: tenantId, name: siteName, locale } = tenant;

  const siteSettingsEntries = await deps.listDocuments(
    tenantId,
    CONTENT_COPY.DRAFT,
    'settings_site',
  );
  if (hasLength(siteSettingsEntries)) return;

  const documents = buildStarterDocuments({
    siteType,
    siteName,
    locale,
    publishedAt: new Date().toISOString(),
  });

  const isAnyCreated = await createStoreDocumentsIfMissing(
    tenantId,
    [
      ...documents.filter((document) => !isSiteSettings(document)),
      ...documents.filter(isSiteSettings),
    ],
    deps.createDocumentIfMissing,
  );
  if (isAnyCreated) await deps.raiseContentVersion(tenantId);
}

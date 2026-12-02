import { buildQaFixtureDocuments } from '@shinefold/config';
import type { TQaFixture } from '@shinefold/config/constants';
import { CONTENT_SOURCE } from '@shinefold/db/constants';
import { createContentAssetIfMissing } from '@shinefold/db/queries/content-assets/create-content-asset-if-missing';
import {
  listPlaceholderAssets,
  PLACEHOLDER_ASSET_IDS,
} from '@shinefold/db/queries/content-assets/starter-placeholder-assets';
import { replaceContentDocument } from '@shinefold/db/queries/content-documents/replace-content-document';
import { raiseTenantContentVersion } from '@shinefold/db/queries/tenants/raise-tenant-content-version';
import type { TTenant } from '@shinefold/db/schema/tenants';

export async function seedQaTenant({
  tenant,
  fixture,
  publishedAt,
}: {
  tenant: TTenant;
  fixture: TQaFixture;
  publishedAt: string;
}): Promise<number> {
  const { id: tenantId, name, contentSource } = tenant;
  if (contentSource !== CONTENT_SOURCE.POSTGRES) {
    throw new Error(
      `seed-qa-tenant: tenant "${name}" keeps its content in ${contentSource}; seed it with the Studio's qa:seed. Nothing was written.`,
    );
  }

  for (const asset of listPlaceholderAssets()) {
    await createContentAssetIfMissing(tenantId, asset);
  }

  const documents = buildQaFixtureDocuments({
    fixture,
    publishedAt,
    placeholderImages: PLACEHOLDER_ASSET_IDS,
  });
  for (const document of documents) {
    await replaceContentDocument(tenantId, document);
  }
  await raiseTenantContentVersion(tenantId);

  return documents.length;
}

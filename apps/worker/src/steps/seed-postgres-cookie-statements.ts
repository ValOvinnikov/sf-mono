import { buildStarterCookieStatement } from '@shinefold/config';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TCreatePostgresContentDeps } from '@worker/utils/step-deps/step-deps';
import { createStoreDocumentsIfMissing } from '@worker/utils/tenant-content/create-store-documents-if-missing';

export async function seedPostgresCookieStatements(
  tenantId: string,
  locales: readonly TLocaleIsoCode[],
  deps: TCreatePostgresContentDeps,
): Promise<void> {
  const isAnyCreated = await createStoreDocumentsIfMissing(
    tenantId,
    locales.map(buildStarterCookieStatement),
    deps.createDocumentIfMissing,
  );
  if (isAnyCreated) await deps.raiseContentVersion(tenantId);
}

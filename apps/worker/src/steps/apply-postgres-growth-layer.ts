import {
  getGrowthLayerBuilder,
  STARTER_DOCUMENT_IDS,
  type TGrowthHomeSlot,
  type TStarterPlaceholderImageIds,
  type TStarterSiteType,
} from '@shinefold/config';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { CONTENT_COPY } from '@shinefold/db/constants';
import {
  listPlaceholderAssets,
  PLACEHOLDER_ASSET_IDS,
} from '@shinefold/db/queries/content-assets/starter-placeholder-assets';
import type { TContentDocumentEntry } from '@shinefold/db/queries/content-documents';
import {
  type THomeModuleSlot,
  withGrowthHomeSlots,
} from '@worker/utils/growth-layer/growth-home-modules';
import {
  isGrowthLayerRecorded,
  recordGrowthLayer,
} from '@worker/utils/growth-layer/postgres-growth-ledger';
import { MIGRATION_LEDGER_ID } from '@worker/utils/migration-ledger/migration-ledger';
import type { TApplyPostgresGrowthLayerDeps } from '@worker/utils/step-deps/step-deps';
import { createStoreDocumentsIfMissing } from '@worker/utils/tenant-content/create-store-documents-if-missing';

type TPostgresGrowthLayerInput = {
  tenantId: string;
  siteType: TStarterSiteType;
  locale: TLocaleIsoCode;
};

type TStoredHomeTemplate = TContentDocument & {
  modules?: THomeModuleSlot[];
};

function isHomeTemplate(
  document: TContentDocument,
): document is TStoredHomeTemplate {
  return document._type === 'template_home';
}

async function recordPlaceholderAssets(
  tenantId: string,
  deps: TApplyPostgresGrowthLayerDeps,
): Promise<TStarterPlaceholderImageIds> {
  for (const asset of listPlaceholderAssets()) {
    await deps.createAssetIfMissing(tenantId, asset);
  }
  return PLACEHOLDER_ASSET_IDS;
}

async function addHomeSections(
  tenantId: string,
  homeTemplate: TMaybeUndefined<TContentDocumentEntry>,
  homeSlots: readonly TGrowthHomeSlot[],
  deps: TApplyPostgresGrowthLayerDeps,
): Promise<void> {
  if (!homeTemplate || !isHomeTemplate(homeTemplate.document)) return;

  const { document, revision } = homeTemplate;
  const modules = withGrowthHomeSlots(document.modules ?? [], homeSlots);
  if (!modules) return;

  const isReplaced = await deps.replaceDocumentAtRevision(
    tenantId,
    { ...document, modules },
    revision,
  );
  if (!isReplaced) {
    throw new Error(
      `The home template changed after revision ${revision} was read.`,
    );
  }
}

// The writes are separate statements, so the ledger entry is written last and a retry finishes what a failed attempt began.
export async function applyPostgresGrowthLayer(
  { tenantId, siteType, locale }: TPostgresGrowthLayerInput,
  deps: TApplyPostgresGrowthLayerDeps,
): Promise<void> {
  const builder = getGrowthLayerBuilder(siteType);
  if (!builder) return;

  const [homeTemplate, ledger] = await Promise.all([
    deps.getDocument(
      tenantId,
      STARTER_DOCUMENT_IDS.HOME_TEMPLATE,
      CONTENT_COPY.PUBLISHED,
    ),
    deps.getDocument(tenantId, MIGRATION_LEDGER_ID, CONTENT_COPY.PUBLISHED),
  ]);
  if (isGrowthLayerRecorded(ledger)) return;

  const layer = builder.usesPlaceholderImages
    ? builder.build({
        locale,
        placeholderImages: await recordPlaceholderAssets(tenantId, deps),
      })
    : builder.build({ locale });

  await createStoreDocumentsIfMissing(
    tenantId,
    layer.documents,
    deps.createDocumentIfMissing,
  );
  await addHomeSections(tenantId, homeTemplate, layer.homeSlots, deps);
  await deps.raiseContentVersion(tenantId);
  await recordGrowthLayer(tenantId, ledger, deps);
}

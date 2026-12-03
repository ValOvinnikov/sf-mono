import 'server-only';

import { CONTENT_EXPORT_LOG } from '@platform/constants/content-export';
import { loadMediaUploadAllowance } from '@platform/server/content/media/media-upload-allowance';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { logger } from '@platform/utils/logger/logger';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { queries } from '@shinefold/db';

import { findExportProblems } from './find-export-problems';
import {
  importExportAssets,
  type TExportAssetsImport,
} from './import-export-assets';
import { importExportDocuments } from './import-export-documents';
import type { TOpenContentExport } from './open-content-export';
import {
  sortExportEntries,
  type TExportDocuments,
} from './sort-export-entries';

type TContentExportCounts = {
  documents: number;
  drafts: number;
  assets: number;
  skipped: number;
};

export type TContentExportPlan = TExportDocuments & {
  counts: TContentExportCounts;
};

export const planContentExport = async (
  tenant: TPlatformTenant,
  { entries, assetFiles }: Pick<TOpenContentExport, 'entries' | 'assetFiles'>,
): Promise<TContentExportPlan> => {
  const sorted = sortExportEntries(entries);
  const { published, drafts, skipped } = sorted;
  const context = {
    ...(await buildContentModelContext(tenant)),
    documents: published,
  };

  for (const problems of findExportProblems(
    [...published, ...drafts],
    context,
  )) {
    logger.warn(CONTENT_EXPORT_LOG.DOCUMENT_INVALID, problems);
  }

  return {
    ...sorted,
    counts: {
      documents: published.length,
      drafts: drafts.length,
      assets: assetFiles.length,
      skipped,
    },
  };
};

export const writeContentExport = async (
  tenant: TPlatformTenant,
  plan: TContentExportPlan,
  { assetFiles }: Pick<TOpenContentExport, 'assetFiles'>,
  { userId, token }: { userId: string; token: string },
): Promise<TExportAssetsImport> => {
  const allowance = await loadMediaUploadAllowance(tenant, userId);
  // A write that fails part-way leaves the earlier ones in place, so the site must still reload what was written.
  try {
    const assets = await importExportAssets(assetFiles, allowance, token);
    for (const { id, failure } of assets.refused) {
      logger.warn(CONTENT_EXPORT_LOG.ASSET_REFUSED, {
        assetId: id,
        ...failure,
      });
    }
    await importExportDocuments(tenant.id, plan, userId);
    return assets;
  } finally {
    await queries.tenants.raiseTenantContentVersion(tenant.id);
  }
};

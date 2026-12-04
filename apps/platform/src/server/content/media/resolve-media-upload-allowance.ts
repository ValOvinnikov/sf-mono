import 'server-only';

import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  loadMediaUploadAllowance,
  type TMediaUploadAllowance,
} from '@platform/server/content/media/media-upload-allowance';
import { queries } from '@shinefold/db';
import { notFound } from 'next/navigation';

export const resolveMediaUploadAllowance = async (
  tenantId: string,
  replacedAssetId?: string,
): Promise<TMediaUploadAllowance> => {
  const { tenant, membership } = await requireContentEditor(tenantId);
  if (tenant.isArchived) notFound();

  const replacedAsset = replacedAssetId
    ? await queries.contentAssets.getContentAsset(tenant.id, replacedAssetId)
    : undefined;

  return loadMediaUploadAllowance(tenant, membership.userId, replacedAsset);
};

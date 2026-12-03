import 'server-only';

import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  loadMediaUploadAllowance,
  type TMediaUploadAllowance,
} from '@platform/server/content/media/media-upload-allowance';
import { notFound } from 'next/navigation';

export const resolveMediaUploadAllowance = async (
  tenantId: string,
): Promise<TMediaUploadAllowance> => {
  const { tenant, membership } = await requireContentEditor(tenantId);
  if (tenant.isArchived) notFound();

  return loadMediaUploadAllowance(tenant, membership.userId);
};

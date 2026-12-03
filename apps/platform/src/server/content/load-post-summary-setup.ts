import 'server-only';

import type { TPostSummarySetup } from '@platform/components/features/content-editor/post-editor-view/use-post-summary';
import { readPostSummaryAction } from '@platform/server/content/read-post-summary-action';
import { savePostSummaryAction } from '@platform/server/content/save-post-summary-action';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';

import { loadPostSummary } from './load-post-summary';

export const loadPostSummarySetup = async (
  tenant: TPlatformTenant,
  postId: string,
): Promise<TPostSummarySetup> => ({
  loaded: await loadPostSummary(tenant, postId),
  read: readPostSummaryAction.bind(null, tenant.id, postId),
  save: savePostSummaryAction.bind(null, tenant.id, postId),
});

import 'server-only';

import type { TPostEditorViewProps } from '@platform/components/features/content-editor/post-editor-view/post-editor-view';
import { plansPageUrl } from '@platform/server/billing/plans-page-url';
import { readPostSendStatusAction } from '@platform/server/content/read-post-send-status-action';
import { readPostSummaryAction } from '@platform/server/content/read-post-summary-action';
import { savePostSummaryAction } from '@platform/server/content/save-post-summary-action';
import { sendPostNowAction } from '@platform/server/content/send-post-now-action';
import { sendPostTestAction } from '@platform/server/content/send-post-test-action';
import { suggestPostFieldsAction } from '@platform/server/content/suggest-post-fields-action';
import { writePostSummaryAgainAction } from '@platform/server/content/write-post-summary-again-action';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { tenantHasNewsletter } from '@platform/utils/tenant-has-newsletter/tenant-has-newsletter';

import { loadPostSummary } from './load-post-summary';

export const loadPostEditorSetup = async (
  tenant: TPlatformTenant,
  postId: string,
): Promise<TPostEditorViewProps['post']> => ({
  summary: {
    loaded: await loadPostSummary(tenant, postId),
    read: readPostSummaryAction.bind(null, tenant.id, postId),
    save: savePostSummaryAction.bind(null, tenant.id, postId),
    writeAgain: writePostSummaryAgainAction.bind(null, tenant.id, postId),
  },
  newsletter: {
    readStatus: readPostSendStatusAction.bind(null, tenant.id, postId),
    sendNow: sendPostNowAction.bind(null, tenant.id, postId),
    sendTest: sendPostTestAction.bind(null, tenant.id, postId),
    isNewsletterInPlan: tenantHasNewsletter(tenant),
  },
  aiAssist: {
    suggest: suggestPostFieldsAction.bind(null, tenant.id, postId),
    plansHref: plansPageUrl(),
  },
});

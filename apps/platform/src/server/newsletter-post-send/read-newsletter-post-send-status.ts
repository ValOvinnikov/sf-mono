import 'server-only';

import {
  readNewsletterPostSend,
  type TNewsletterPostSendRequest,
} from '@platform/server/newsletter-post-send/read-newsletter-post-send';
import { toNewsletterPostSendState } from '@platform/utils/newsletter-post-send-state/newsletter-post-send-state';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import {
  ACTION_OUTCOME,
  type TNewsletterPostSendStatus,
} from '@shinefold/config';

export const readNewsletterPostSendStatus = async (
  tenant: TPlatformTenant,
  post: TNewsletterPostSendRequest,
): Promise<TNewsletterPostSendStatus> => {
  const { claim, bandCeiling, confirmedCount, sendingOffCause, sendNow } =
    await readNewsletterPostSend(tenant, post);

  return {
    outcome: ACTION_OUTCOME.SUCCESS,
    ...toNewsletterPostSendState(claim, bandCeiling, new Date()),
    confirmedCount,
    sendingOffCause,
    sendNow,
  };
};

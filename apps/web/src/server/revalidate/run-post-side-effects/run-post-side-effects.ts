import type { TMaybeUndefined } from '@shinefold/config';
import {
  isTenantStoreContext,
  type TTenantContentContext,
} from '@shinefold/service';
import type { TPostWebhookEvent } from '@web/server/revalidate/post-webhook-event/post-webhook-event';
import { removeDeletedPostBookmarks } from '@web/server/revalidate/remove-deleted-post-bookmarks/remove-deleted-post-bookmarks';
import { schedulePostPurge } from '@web/server/revalidate/schedule-post-purge/schedule-post-purge';
import { stampFirstPostPublished } from '@web/server/revalidate/stamp-first-post-published/stamp-first-post-published';
import { startNewsletterPostSend } from '@web/server/revalidate/start-newsletter-post-send/start-newsletter-post-send';
import { startSkimGeneration } from '@web/server/revalidate/start-skim-generation/start-skim-generation';

type TRunPostSideEffectsInput = TPostWebhookEvent & {
  tenant: TMaybeUndefined<TTenantContentContext>;
};

/** Resolves to the number of bookmarks removed. */
export const runPostSideEffects = async ({
  tenant,
  ...postEvent
}: TRunPostSideEffectsInput): Promise<number> => {
  const bookmarksRemoved = await removeDeletedPostBookmarks(postEvent);
  await stampFirstPostPublished(postEvent);
  await startNewsletterPostSend(postEvent);
  await schedulePostPurge({ ...postEvent, tenant });
  if (!tenant || !isTenantStoreContext(tenant)) {
    startSkimGeneration({ ...postEvent, tenant });
  }
  return bookmarksRemoved;
};

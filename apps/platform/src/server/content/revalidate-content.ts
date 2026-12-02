import 'server-only';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { postWebRevalidate } from '@platform/server/web-revalidate/post-web-revalidate';
import type { TSanityWebhookOperation } from '@shinefold/config/constants';
import type { TContentDocument, TMaybeNull } from '@shinefold/config/types';

const REVALIDATE_CONTENT_PATH = '/api/revalidate-content';

export type TContentChange = {
  tenantId: string;
  operation: TSanityWebhookOperation;
  before: TMaybeNull<TContentDocument>;
  after: TMaybeNull<TContentDocument>;
};

export const revalidateContent = (change: TContentChange): Promise<void> => {
  const { tenantId, before, after } = change;

  return postWebRevalidate({
    path: REVALIDATE_CONTENT_PATH,
    body: change,
    log: {
      skipped: CONTENT_EDITOR_LOG.REVALIDATE_SKIPPED,
      failed: CONTENT_EDITOR_LOG.REVALIDATE_FAILED,
      error: CONTENT_EDITOR_LOG.REVALIDATE_ERROR,
    },
    context: { tenantId, documentId: (after ?? before)?._id },
  });
};

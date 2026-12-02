import { SITE_CONFIG_LOG } from '@platform/constants/site-config';
import { postWebRevalidate } from '@platform/server/web-revalidate/post-web-revalidate';

const REVALIDATE_PATH = '/api/revalidate-site-config';

export const revalidateSiteConfig = (tenantId: string): Promise<void> =>
  postWebRevalidate({
    path: REVALIDATE_PATH,
    body: { tenantId },
    log: {
      skipped: SITE_CONFIG_LOG.REVALIDATE_SKIPPED,
      failed: SITE_CONFIG_LOG.REVALIDATE_FAILED,
      error: SITE_CONFIG_LOG.REVALIDATE_ERROR,
    },
  });

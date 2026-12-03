import 'server-only';

import { MEDIA_LOG } from '@platform/constants/media';
import { revalidateContent } from '@platform/server/content/revalidate-content';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { SANITY_WEBHOOK_OPERATION } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { isDefined } from 'remeda';

const loadPublishedUsers = async (tenantId: string, assetId: string) => {
  const uses = await queries.contentAssets.listContentAssetUses(
    tenantId,
    assetId,
    {},
  );
  const entries = await Promise.all(
    uses
      .filter(({ isUsedByPublishedCopy }) => isUsedByPublishedCopy)
      .map(({ id }) =>
        queries.contentDocuments.getContentDocument(
          tenantId,
          id,
          CONTENT_COPY.PUBLISHED,
        ),
      ),
  );

  return entries.filter(isDefined);
};

export const revalidateAssetUsers = async (
  tenantId: string,
  assetId: string,
): Promise<void> => {
  try {
    const users = await loadPublishedUsers(tenantId, assetId);
    await Promise.all(
      users.map(({ document }) =>
        revalidateContent({
          tenantId,
          operation: SANITY_WEBHOOK_OPERATION.UPDATE,
          before: document,
          after: document,
        }),
      ),
    );
  } catch (error) {
    logger.error(MEDIA_LOG.USERS_REVALIDATE_FAILED, {
      tenantId,
      assetId,
      ...toLoggableError(error),
    });
  }
};

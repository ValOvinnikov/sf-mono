import 'server-only';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { revalidateContent } from '@platform/server/content/revalidate-content';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { SANITY_WEBHOOK_OPERATION } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import type { TReorderSectionPagesInput } from '@shinefold/db/queries/content-documents';

export const rankSectionPages = async (
  input: TReorderSectionPagesInput,
): Promise<boolean> => {
  const changed = await queries.contentDocuments.reorderSectionPages(input);
  if (!changed) return false;

  await Promise.all(
    changed.map(({ before, after }) =>
      revalidateContent({
        tenantId: input.tenantId,
        operation: SANITY_WEBHOOK_OPERATION.UPDATE,
        before,
        after,
      }),
    ),
  );

  return true;
};

export const rankAfterWrite = async (
  input: TReorderSectionPagesInput,
): Promise<void> => {
  const { tenantId, parentId, pageIds } = input;

  try {
    if (await rankSectionPages(input)) return;

    logger.warn(CONTENT_EDITOR_LOG.PAGE_RANK_SKIPPED, {
      tenantId,
      parentId,
      documentId: pageIds.at(-1),
    });
  } catch (error) {
    logger.warn(CONTENT_EDITOR_LOG.PAGE_RANK_SKIPPED, {
      tenantId,
      parentId,
      documentId: pageIds.at(-1),
      ...toLoggableError(error),
    });
  }
};

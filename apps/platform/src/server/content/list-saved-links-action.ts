'use server';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';

import type { TRichTextLinksResult } from './rich-text-link-result';
import { listPublishedLinks, summarizeLinks } from './rich-text-links';

export const listSavedLinksAction = async (
  tenantId: string,
): Promise<TRichTextLinksResult> => {
  const parsed = tenantIdSchema.safeParse(tenantId);
  if (!parsed.success) return { isLoaded: false };

  const { tenant } = await requireContentEditor(parsed.data);

  try {
    const links = await listPublishedLinks(tenant.id);

    return {
      isLoaded: true,
      links: await summarizeLinks(
        tenant,
        links,
        new Set(links.map(({ _id }) => _id)),
      ),
    };
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.RICH_TEXT_LINKS_FAILED, {
      tenantId: tenant.id,
      ...toLoggableError(error),
    });
    return { isLoaded: false };
  }
};

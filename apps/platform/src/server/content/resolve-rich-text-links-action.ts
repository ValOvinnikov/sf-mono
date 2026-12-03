'use server';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { LINK_DOCUMENT_TYPE } from '@platform/utils/link-document-type/link-document-type';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { unique } from 'remeda';
import { z } from 'zod';

import type { TRichTextLinksResult } from './rich-text-link-result';
import { listPublishedLinks, summarizeLinks } from './rich-text-links';

const MAX_LINK_IDS = 500;

const resolveRichTextLinksInputSchema = z.object({
  tenantId: tenantIdSchema,
  linkIds: z.array(z.string().min(1)).max(MAX_LINK_IDS),
});

type TResolveRichTextLinksInput = z.input<
  typeof resolveRichTextLinksInputSchema
>;

export const resolveRichTextLinksAction = async (
  input: TResolveRichTextLinksInput,
): Promise<TRichTextLinksResult> => {
  const parsed = resolveRichTextLinksInputSchema.safeParse(input);
  if (!parsed.success) return { isLoaded: false };

  const { tenant } = await requireContentEditor(parsed.data.tenantId);
  const linkIds = unique(parsed.data.linkIds);

  try {
    const [entries, published] = await Promise.all([
      Promise.all(
        linkIds.map((id) =>
          queries.contentDocuments.getContentDocument(
            tenant.id,
            id,
            CONTENT_COPY.DRAFT,
          ),
        ),
      ),
      listPublishedLinks(tenant.id),
    ]);
    const links = entries.flatMap((entry) =>
      entry?.document._type === LINK_DOCUMENT_TYPE ? [entry.document] : [],
    );

    return {
      isLoaded: true,
      links: await summarizeLinks(
        tenant,
        links,
        new Set(published.map(({ _id }) => _id)),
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

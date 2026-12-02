import 'server-only';

import { SAMPLE_CONTENT_LOG } from '@platform/constants/sample-content';
import { revalidateContent } from '@platform/server/content/revalidate-content';
import { logger } from '@platform/utils/logger/logger';
import { SANITY_WEBHOOK_OPERATION } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import type { TChangedPublishedCopy } from '@shinefold/db/queries/content-documents';
import { isUndefined } from '@shinefold/utils/primitives';
import { z } from 'zod';

const contentDocumentSchema = z.looseObject({
  _id: z.string(),
  _type: z.string(),
  language: z
    .string()
    .nullish()
    .transform((language) => language ?? undefined),
}) satisfies z.ZodType<TContentDocument>;

const changedPublishedCopiesSchema = z.array(
  z
    .object({
      before: contentDocumentSchema,
      after: contentDocumentSchema.optional(),
    })
    .transform(({ before, after }) => ({
      before,
      after,
    })) satisfies z.ZodType<TChangedPublishedCopy>,
);

const revalidateChangedCopy =
  (tenantId: string) =>
  ({ before, after }: TChangedPublishedCopy): Promise<void> =>
    revalidateContent({
      tenantId,
      operation: after
        ? SANITY_WEBHOOK_OPERATION.UPDATE
        : SANITY_WEBHOOK_OPERATION.DELETE,
      before,
      after: after ?? null,
    });

export const purgeChangedCopies = async (
  tenantId: string,
  changedPublishedCopies: unknown,
): Promise<void> => {
  if (isUndefined(changedPublishedCopies)) return;

  const parsed = changedPublishedCopiesSchema.safeParse(changedPublishedCopies);
  if (!parsed.success) {
    logger.error(SAMPLE_CONTENT_LOG.CHANGED_COPIES_INVALID, { tenantId });
    return;
  }

  await Promise.all(parsed.data.map(revalidateChangedCopy(tenantId)));
};

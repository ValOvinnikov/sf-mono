'use server';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { isErrorProblem } from '@platform/utils/content-field-problem/content-field-problem';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import { ACTION_OUTCOME } from '@shinefold/config';
import { CONTENT_RULE, LINK_TYPE } from '@shinefold/config/constants';
import { validateContentDocument } from '@shinefold/config/content-model';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { z } from 'zod';

import { linkDocumentFor } from './build-link-document';
import { createLinkDocument } from './create-link-document';
import type { TSaveRichTextLinkResult } from './rich-text-link-result';
import { findReusableLink, listPublishedLinks } from './rich-text-links';

const saveRichTextLinkInputSchema = z.object({
  tenantId: tenantIdSchema,
  destination: z.discriminatedUnion('linkType', [
    z.object({
      linkType: z.literal(LINK_TYPE.INTERNAL),
      pageId: z.string().min(1),
    }),
    z.object({
      linkType: z.literal(LINK_TYPE.EXTERNAL),
      url: z.string().trim(),
      openInNewTab: z.boolean(),
    }),
  ]),
});

type TSaveRichTextLinkInput = z.input<typeof saveRichTextLinkInputSchema>;

const invalidInput = (): TSaveRichTextLinkResult => ({
  outcome: ACTION_OUTCOME.INVALID,
  fieldErrors: {},
});

export const saveRichTextLinkAction = async (
  input: TSaveRichTextLinkInput,
): Promise<TSaveRichTextLinkResult> => {
  const parsed = saveRichTextLinkInputSchema.safeParse(input);
  if (!parsed.success) return invalidInput();

  const { tenant, membership } = await requireContentEditor(
    parsed.data.tenantId,
  );
  if (tenant.isArchived) return invalidInput();

  const { destination } = parsed.data;

  try {
    const [published, document, context] = await Promise.all([
      listPublishedLinks(tenant.id),
      linkDocumentFor(tenant, destination),
      buildContentModelContext(tenant),
    ]);
    if (!document) return invalidInput();

    const urlProblem = validateContentDocument(document, context)
      .filter(isErrorProblem)
      .find(({ code }) => code === CONTENT_RULE.LINK_ADDRESS);
    if (urlProblem) {
      return {
        outcome: ACTION_OUTCOME.INVALID,
        fieldErrors: { url: { reason: urlProblem.code } },
      };
    }

    const reusable = findReusableLink(published, destination, tenant.locale);
    if (reusable) {
      return { outcome: ACTION_OUTCOME.SUCCESS, linkId: reusable._id };
    }

    return await createLinkDocument(tenant.id, membership.userId, document);
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.RICH_TEXT_LINK_SAVE_FAILED, {
      tenantId: tenant.id,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};

'use server';

import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { invalidOutcome } from '@platform/utils/invalid-outcome/invalid-outcome';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import { LINK_TYPE } from '@shinefold/config/constants';
import { z } from 'zod';

import { linkDocumentFor } from './build-link-document';
import type { TSaveRichTextLinkResult } from './rich-text-link-result';
import {
  linkSaveFailed,
  loadLinkScope,
  saveLinkDocument,
} from './save-link-document';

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

export const saveRichTextLinkAction = async (
  input: TSaveRichTextLinkInput,
): Promise<TSaveRichTextLinkResult> => {
  const parsed = saveRichTextLinkInputSchema.safeParse(input);
  if (!parsed.success) return invalidOutcome();

  const { tenant, membership } = await requireContentEditor(
    parsed.data.tenantId,
  );
  if (tenant.isArchived) return invalidOutcome();

  const { destination } = parsed.data;

  try {
    const [scope, document] = await Promise.all([
      loadLinkScope(tenant, membership.userId),
      linkDocumentFor(tenant, destination),
    ]);
    if (!document) return invalidOutcome();

    return await saveLinkDocument(scope, destination, document);
  } catch (error) {
    return linkSaveFailed(tenant.id, error);
  }
};

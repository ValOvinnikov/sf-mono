'use server';

import { DRAFT_PREVIEW_REFUSAL } from '@platform/constants/draft-preview';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  resolveDraftPreview,
  type TDraftPreview,
} from '@platform/server/draft-preview/resolve-draft-preview';
import { z } from 'zod';

const resolveContentPreviewInputSchema = z.object({
  tenantId: z.uuid(),
  documentId: z.string().min(1),
});

type TResolveContentPreviewInput = z.input<
  typeof resolveContentPreviewInputSchema
>;

export const resolveContentPreviewAction = async (
  input: TResolveContentPreviewInput,
): Promise<TDraftPreview> => {
  const parsed = resolveContentPreviewInputSchema.safeParse(input);
  if (!parsed.success) {
    return { isReady: false, refusal: DRAFT_PREVIEW_REFUSAL.NOT_FOUND };
  }

  const { tenantId, documentId } = parsed.data;
  const { tenant } = await requireContentEditor(tenantId);

  return resolveDraftPreview(tenant, documentId);
};

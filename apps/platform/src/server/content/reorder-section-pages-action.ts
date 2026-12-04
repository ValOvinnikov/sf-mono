'use server';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import {
  CONTENT_DOCUMENT_REFUSAL,
  type TContentDocumentRefusal,
} from '@platform/constants/content-list';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { canTakeContentAction } from '@platform/utils/content-permissions/content-permissions';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import { ACTION_OUTCOME, type TActionResult } from '@shinefold/config';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { z } from 'zod';

import { rankSectionPages } from './rank-section-pages';

export type TPageTreeChangeResult = TActionResult<
  typeof ACTION_OUTCOME.REFUSED | typeof ACTION_OUTCOME.SERVER_ERROR,
  never,
  never,
  TContentDocumentRefusal
>;

const documentIdSchema = z.string().min(1);

const reorderInputSchema = z.object({
  parentId: documentIdSchema.nullable(),
  language: z.string().min(1),
  pageIds: z.array(documentIdSchema).min(1),
});

type TReorderSectionPagesActionInput = z.infer<typeof reorderInputSchema>;

export const reorderSectionPagesAction = async (
  tenantId: string,
  input: TReorderSectionPagesActionInput,
): Promise<TPageTreeChangeResult> => {
  const parsedTenantId = tenantIdSchema.safeParse(tenantId);
  const parsed = reorderInputSchema.safeParse(input);
  if (!parsedTenantId.success || !parsed.success) {
    return refusedOutcome(CONTENT_DOCUMENT_REFUSAL.NOT_FOUND);
  }

  const { tenant, viewer } = await requireContentEditor(parsedTenantId.data);
  if (tenant.isArchived) {
    return refusedOutcome(CONTENT_DOCUMENT_REFUSAL.ARCHIVED);
  }
  if (!canTakeContentAction(viewer, ADDED_PAGE_TYPE, CONTENT_ACTION.EDIT)) {
    return refusedOutcome(CONTENT_DOCUMENT_REFUSAL.OWNER_ONLY);
  }

  try {
    const isRanked = await rankSectionPages({
      tenantId: tenant.id,
      ...parsed.data,
    });

    return isRanked
      ? toOutcome(ACTION_OUTCOME.SUCCESS)
      : refusedOutcome(CONTENT_DOCUMENT_REFUSAL.NOT_FOUND);
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.PAGE_REORDER_FAILED, {
      tenantId: tenant.id,
      parentId: parsed.data.parentId,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};

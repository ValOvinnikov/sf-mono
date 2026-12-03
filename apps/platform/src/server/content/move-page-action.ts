'use server';

import { CONTENT_DRAFT_SAVE_REFUSAL } from '@platform/constants/content-draft-save';
import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import {
  canPlaceUnder,
  findPageRow,
  siblingRows,
} from '@platform/utils/page-tree-placement/page-tree-placement';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import { ACTION_OUTCOME } from '@shinefold/config';
import {
  LANDING_PARENT_FIELD,
  ORDER_RANK_FIELD,
} from '@shinefold/config/content-model';
import { reference } from '@shinefold/config/starter-content/starter-fields';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { omit } from 'remeda';
import { z } from 'zod';

import { loadAddedPageForest } from './added-page-forest';
import { changedElsewhereOutcome } from './changed-elsewhere-outcome';
import { rankAfterWrite } from './rank-section-pages';
import type { TSaveContentDraftResult } from './save-content-draft-action';

const moveInputSchema = z.object({
  pageId: z.string().min(1),
  parentId: z.string().min(1).nullable(),
  revision: z.number().int().nonnegative(),
});

type TMovePageInput = z.infer<typeof moveInputSchema>;

export type TMovePageResult =
  | Exclude<TSaveContentDraftResult, { outcome: typeof ACTION_OUTCOME.SUCCESS }>
  | { outcome: typeof ACTION_OUTCOME.SUCCESS };

export const movePageAction = async (
  tenantId: string,
  input: TMovePageInput,
): Promise<TMovePageResult> => {
  const parsedTenantId = tenantIdSchema.safeParse(tenantId);
  const parsed = moveInputSchema.safeParse(input);
  if (!parsedTenantId.success || !parsed.success) {
    return refusedOutcome(CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND);
  }

  const { tenant, membership } = await requireContentEditor(
    parsedTenantId.data,
  );
  if (tenant.isArchived) {
    return refusedOutcome(CONTENT_DRAFT_SAVE_REFUSAL.ARCHIVED);
  }

  const { pageId, parentId, revision } = parsed.data;

  try {
    const [forest, entry] = await Promise.all([
      loadAddedPageForest(tenant),
      queries.contentDocuments.getContentDocument(
        tenant.id,
        pageId,
        CONTENT_COPY.DRAFT,
      ),
    ]);
    const page = findPageRow(forest, pageId);
    if (!entry || !page || !canPlaceUnder(forest, pageId, parentId)) {
      return refusedOutcome(CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND);
    }

    const saved = await queries.contentDocuments.saveContentDocumentDraft(
      tenant.id,
      {
        ...omit(entry.document, [LANDING_PARENT_FIELD, ORDER_RANK_FIELD]),
        ...(parentId && { [LANDING_PARENT_FIELD]: reference(parentId) }),
      },
      revision,
      membership.userId,
    );
    if (!saved.ok) {
      return saved.error
        ? changedElsewhereOutcome(saved.error)
        : refusedOutcome(CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND);
    }

    const siblingIds = siblingRows(forest, parentId)
      .map(({ id }) => id)
      .filter((id) => id !== pageId);
    await rankAfterWrite({
      tenantId: tenant.id,
      parentId,
      language: page.language,
      pageIds: [...siblingIds, pageId],
    });

    return toOutcome(ACTION_OUTCOME.SUCCESS);
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.PAGE_MOVE_FAILED, {
      tenantId: tenant.id,
      documentId: pageId,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};

'use server';

import { CONTENT_DRAFT_SAVE_REFUSAL } from '@platform/constants/content-draft-save';
import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { findContentEditor } from '@platform/server/auth/require-content-editor';
import {
  loadGuidePage,
  type TGuidePage,
} from '@platform/server/content-editor/load-guide-page';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ACTION_OUTCOME, type TOutcome } from '@shinefold/config';
import { toOutcome } from '@shinefold/utils/to-outcome';

export type TLoadGuidePageResult =
  | ({ outcome: typeof ACTION_OUTCOME.SUCCESS } & TGuidePage)
  | {
      outcome: typeof ACTION_OUTCOME.REFUSED;
      reason: typeof CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND;
    }
  | TOutcome<typeof ACTION_OUTCOME.SERVER_ERROR>;

export const loadGuidePageAction = async (
  tenantId: string,
  pageId: string,
): Promise<TLoadGuidePageResult> => {
  const editor = await findContentEditor(tenantId);
  if (!editor) return refusedOutcome(CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND);

  const { tenant } = editor;
  try {
    const page = await loadGuidePage(tenant.id, tenant.locale, pageId);

    return page
      ? { outcome: ACTION_OUTCOME.SUCCESS, ...page }
      : refusedOutcome(CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND);
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.LOAD_DRAFT_FAILED, {
      tenantId: tenant.id,
      documentId: pageId,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};

import 'server-only';

import { CONTENT_DRAFT_SAVE_REFUSAL } from '@platform/constants/content-draft-save';
import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { findContentEditor } from '@platform/server/auth/require-content-editor';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ACTION_OUTCOME, type TOutcome } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { toOutcome } from '@shinefold/utils/to-outcome';

export type TContentEditorLoadResult<TLoaded> =
  | ({ outcome: typeof ACTION_OUTCOME.SUCCESS } & TLoaded)
  | {
      outcome: typeof ACTION_OUTCOME.REFUSED;
      reason: typeof CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND;
    }
  | TOutcome<typeof ACTION_OUTCOME.SERVER_ERROR>;

export const loadForContentEditor = async <TLoaded extends object>(
  tenantId: string,
  documentId: string,
  load: (tenant: TPlatformTenant) => Promise<TMaybeUndefined<TLoaded>>,
): Promise<TContentEditorLoadResult<TLoaded>> => {
  const editor = await findContentEditor(tenantId);
  if (!editor) return refusedOutcome(CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND);

  const { tenant } = editor;
  try {
    const loaded = await load(tenant);

    return loaded
      ? { outcome: ACTION_OUTCOME.SUCCESS, ...loaded }
      : refusedOutcome(CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND);
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.LOAD_DRAFT_FAILED, {
      tenantId: tenant.id,
      documentId,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};

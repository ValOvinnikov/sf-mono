import 'server-only';

import type { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { CONTENT_REVERT_REFUSAL } from '@platform/constants/content-revert';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { isEditableContentSection } from '@platform/utils/content-editor-section/content-editor-section';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import { ACTION_OUTCOME } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import type { TValueOf } from '@shinefold/config/utils';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import type { TContentDocumentLastSave } from '@shinefold/db/queries/content-documents';
import type { TResult } from '@shinefold/utils';
import { isOneOf } from '@shinefold/utils/primitives';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { z } from 'zod';

import { changedElsewhereValues } from './changed-elsewhere-values';
import type {
  TRevertContentInput,
  TRevertContentResult,
} from './revert-content-result';

type TRevertTarget = {
  tenantId: string;
  documentId: string;
  revision: number;
  userId: string;
};

type TContentRevertRun = {
  tenantId: string;
  section: string;
  documentId: string;
  input: TRevertContentInput;
  failureEvent: TValueOf<typeof CONTENT_EDITOR_LOG>;
  canRevert: (type: string) => boolean;
  revert: (
    target: TRevertTarget,
  ) => Promise<
    TResult<{ revision: number }, TMaybeUndefined<TContentDocumentLastSave>>
  >;
};

const revertInputSchema = z.object({
  revision: z.number().int().nonnegative(),
});

export const runContentRevert = async ({
  tenantId,
  section,
  documentId,
  input,
  failureEvent,
  canRevert,
  revert,
}: TContentRevertRun): Promise<TRevertContentResult> => {
  const parsed = revertInputSchema.safeParse(input);
  if (
    !tenantIdSchema.safeParse(tenantId).success ||
    !isEditableContentSection(section) ||
    !parsed.success
  ) {
    return refusedOutcome(CONTENT_REVERT_REFUSAL.NOT_FOUND);
  }

  const { tenant, membership } = await requireContentEditor(tenantId);
  if (tenant.isArchived) return refusedOutcome(CONTENT_REVERT_REFUSAL.ARCHIVED);

  try {
    const entry = await queries.contentDocuments.getContentDocument(
      tenant.id,
      documentId,
      CONTENT_COPY.DRAFT,
    );
    const type = entry?.document._type;
    if (!type || !isOneOf(CONTENT_SECTION_EDITORS[section].types, type)) {
      return refusedOutcome(CONTENT_REVERT_REFUSAL.NOT_FOUND);
    }
    if (!canRevert(type)) {
      return refusedOutcome(CONTENT_REVERT_REFUSAL.ALWAYS_PUBLISHED);
    }

    const reverted = await revert({
      tenantId: tenant.id,
      documentId,
      revision: parsed.data.revision,
      userId: membership.userId,
    });
    if (reverted.ok) {
      return {
        outcome: ACTION_OUTCOME.SUCCESS,
        revision: reverted.data.revision,
      };
    }

    return reverted.error
      ? refusedOutcome(
          CONTENT_REVERT_REFUSAL.CHANGED_ELSEWHERE,
          changedElsewhereValues(reverted.error),
        )
      : refusedOutcome(CONTENT_REVERT_REFUSAL.NOT_FOUND);
  } catch (error) {
    logger.error(failureEvent, {
      tenantId: tenant.id,
      documentId,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};

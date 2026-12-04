import 'server-only';

import type { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import type { TContentAction } from '@platform/constants/content-permissions';
import {
  CONTENT_REVERT_REFUSAL,
  type TDocumentInUseAction,
} from '@platform/constants/content-revert';
import { canTakeContentAction } from '@platform/utils/content-permissions/content-permissions';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ACTION_OUTCOME } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import type { TValueOf } from '@shinefold/config/utils';
import type { TContentDocumentLastSave } from '@shinefold/db/queries/content-documents';
import type { TResult } from '@shinefold/utils';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { toOutcome } from '@shinefold/utils/to-outcome';

import {
  admitContentRevisionAction,
  findSectionDocument,
  type TContentRevisionInput,
} from './admit-content-revision-action';
import { changedElsewhereValues } from './changed-elsewhere-values';
import { documentInUseRefusal } from './content-trash-access';
import { findDocumentInUse } from './document-in-use/find-document-in-use';
import type { TRevertContentResult } from './revert-content-result';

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
  input: TContentRevisionInput;
  failureEvent: TValueOf<typeof CONTENT_EDITOR_LOG>;
  action: TContentAction;
  canRevert: (type: string) => boolean;
  inUseAction?: TDocumentInUseAction;
  revert: (
    target: TRevertTarget,
  ) => Promise<
    TResult<{ revision: number }, TMaybeUndefined<TContentDocumentLastSave>>
  >;
};

export const runContentRevert = async ({
  tenantId,
  section,
  documentId,
  input,
  failureEvent,
  action,
  canRevert,
  inUseAction,
  revert,
}: TContentRevertRun): Promise<TRevertContentResult> => {
  const access = await admitContentRevisionAction(tenantId, section, input);
  if (!access.isAdmitted) return refusedOutcome(access.reason);

  const {
    context: { tenant, membership, viewer },
    section: admittedSection,
    revision,
  } = access;

  try {
    const entry = await findSectionDocument(
      tenant.id,
      admittedSection,
      documentId,
    );
    if (!entry) return refusedOutcome(CONTENT_REVERT_REFUSAL.NOT_FOUND);
    if (!canRevert(entry.document._type)) {
      return refusedOutcome(CONTENT_REVERT_REFUSAL.ALWAYS_PUBLISHED);
    }
    if (!canTakeContentAction(viewer, entry.document._type, action)) {
      return refusedOutcome(CONTENT_REVERT_REFUSAL.OWNER_ONLY);
    }

    const places = inUseAction
      ? await findDocumentInUse({
          tenantId: tenant.id,
          defaultLanguage: tenant.locale,
          documentId,
          action: inUseAction,
        })
      : [];
    if (hasArrayGotItems(places)) return documentInUseRefusal(places);

    const reverted = await revert({
      tenantId: tenant.id,
      documentId,
      revision,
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

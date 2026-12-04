'use server';

import {
  CONTENT_DRAFT_SAVE_REFUSAL,
  type TContentDraftSaveRefusal,
} from '@platform/constants/content-draft-save';
import {
  CONTENT_EDITOR_LOG,
  KEPT_DRAFT_FIELDS,
} from '@platform/constants/content-editor';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { findContentEditor } from '@platform/server/auth/require-content-editor';
import { canTakeContentAction } from '@platform/utils/content-permissions/content-permissions';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import {
  ACTION_OUTCOME,
  type TActionResult,
  type TOutcome,
} from '@shinefold/config';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { toOutcome } from '@shinefold/utils/to-outcome';

import { changedElsewhereValues } from './changed-elsewhere-values';
import { makesNestedGuide } from './makes-nested-guide';
import {
  parseSaveContentDraftInput,
  type TSaveContentDraftInput,
} from './save-content-draft-input';
import { settleSavedDraft } from './settle-saved-draft';
import { isStoredAutomaticRedirect } from './stored-automatic-redirect';

type TSaveContentDraftFailure = Exclude<
  TActionResult<
    typeof ACTION_OUTCOME.REFUSED | typeof ACTION_OUTCOME.SERVER_ERROR,
    never,
    never,
    TContentDraftSaveRefusal
  >,
  TOutcome<typeof ACTION_OUTCOME.SUCCESS>
>;

export type TSaveContentDraftResult =
  | {
      outcome: typeof ACTION_OUTCOME.SUCCESS;
      revision: number;
      matchesPublished: boolean;
    }
  | TSaveContentDraftFailure;

export type TSaveContentDraft = (
  input: TSaveContentDraftInput,
) => Promise<TSaveContentDraftResult>;

export const saveContentDraftAction = async (
  tenantId: string,
  section: TEditableContentSection,
  documentId: string,
  input: TSaveContentDraftInput,
): Promise<TSaveContentDraftResult> => {
  const refuse = (reason: TContentDraftSaveRefusal) => {
    logger.warn(CONTENT_EDITOR_LOG.SAVE_DRAFT_REFUSED, {
      tenantId,
      documentId,
      reason,
    });
    return refusedOutcome(reason);
  };

  const editor = await findContentEditor(tenantId);
  if (!editor) return refuse(CONTENT_DRAFT_SAVE_REFUSAL.NOT_ALLOWED);

  const { tenant, membership, viewer } = editor;
  const parsed = parseSaveContentDraftInput(section, documentId, input);
  if (!parsed) return refuse(CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND);

  if (tenant.isArchived) return refuse(CONTENT_DRAFT_SAVE_REFUSAL.ARCHIVED);

  const { document, revision } = parsed;
  if (!canTakeContentAction(viewer, document._type, CONTENT_ACTION.EDIT)) {
    return refuse(CONTENT_DRAFT_SAVE_REFUSAL.OWNER_ONLY);
  }

  try {
    const stored = await queries.contentDocuments.getContentDocument(
      tenant.id,
      documentId,
      CONTENT_COPY.DRAFT,
    );
    if (stored?.document._type !== document._type) {
      return refuse(CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND);
    }
    if (await isStoredAutomaticRedirect(tenant.id, section, documentId)) {
      return refuse(CONTENT_DRAFT_SAVE_REFUSAL.READ_ONLY);
    }
    if (await makesNestedGuide(tenant.id, stored.document, document)) {
      return refuse(CONTENT_DRAFT_SAVE_REFUSAL.NESTED_GUIDE);
    }

    const saved = await queries.contentDocuments.saveContentDocumentDraft(
      tenant.id,
      document,
      revision,
      membership.userId,
      KEPT_DRAFT_FIELDS[document._type] ?? [],
    );
    if (saved.ok) {
      return {
        outcome: ACTION_OUTCOME.SUCCESS,
        ...(await settleSavedDraft({
          tenantId: tenant.id,
          documentId,
          revision: saved.data.revision,
          userId: membership.userId,
        })),
      };
    }

    return saved.error
      ? refusedOutcome(
          CONTENT_DRAFT_SAVE_REFUSAL.CHANGED_ELSEWHERE,
          changedElsewhereValues(saved.error),
        )
      : refuse(CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND);
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.SAVE_DRAFT_FAILED, {
      tenantId: tenant.id,
      documentId,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};

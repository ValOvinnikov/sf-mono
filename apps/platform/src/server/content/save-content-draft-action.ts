'use server';

import {
  CONTENT_DRAFT_SAVE_REFUSAL,
  type TContentDraftSaveRefusal,
} from '@platform/constants/content-draft-save';
import {
  CONTENT_EDITOR_LOG,
  KEPT_DRAFT_FIELDS,
} from '@platform/constants/content-editor';
import {
  CONTENT_SECTION_EDITORS,
  type TEditableContentSection,
} from '@platform/constants/content-section-editors';
import { findContentEditor } from '@platform/server/auth/require-content-editor';
import { contentDocumentSchema } from '@platform/utils/content-document-schema/content-document-schema';
import { isEditableContentSection } from '@platform/utils/content-editor-section/content-editor-section';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import {
  ACTION_OUTCOME,
  type TActionResult,
  type TOutcome,
} from '@shinefold/config';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { z } from 'zod';

import { changedElsewhereValues } from './changed-elsewhere-values';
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
  | { outcome: typeof ACTION_OUTCOME.SUCCESS; revision: number }
  | TSaveContentDraftFailure;

type TSaveContentDraftInput = { document: TContentDocument; revision: number };

export type TSaveContentDraft = (
  input: TSaveContentDraftInput,
) => Promise<TSaveContentDraftResult>;

const saveInputSchema = (
  section: TEditableContentSection,
  documentId: string,
) =>
  z.object({
    revision: z.number().int().nonnegative(),
    document: contentDocumentSchema.extend({
      _id: z.literal(documentId),
      _type: z.enum(CONTENT_SECTION_EDITORS[section].types),
    }),
  });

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

  const { tenant, membership } = editor;
  const parsed =
    isEditableContentSection(section) &&
    saveInputSchema(section, documentId).safeParse(input);
  if (!parsed || !parsed.success) {
    return refuse(CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND);
  }

  if (tenant.isArchived) return refuse(CONTENT_DRAFT_SAVE_REFUSAL.ARCHIVED);

  const { document, revision } = parsed.data;

  try {
    if (await isStoredAutomaticRedirect(tenant.id, section, documentId)) {
      return refuse(CONTENT_DRAFT_SAVE_REFUSAL.READ_ONLY);
    }

    const saved = await queries.contentDocuments.saveContentDocumentDraft(
      tenant.id,
      document,
      revision,
      membership.userId,
      KEPT_DRAFT_FIELDS[document._type] ?? [],
    );
    if (saved.ok) {
      return { outcome: ACTION_OUTCOME.SUCCESS, revision: saved.data.revision };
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

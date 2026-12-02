'use server';

import {
  CONTENT_DRAFT_SAVE_REFUSAL,
  CONTENT_EDITOR_LOG,
  CONTENT_SECTION_EDITORS,
  type TContentDraftSaveRefusal,
  type TEditableContentSection,
} from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { contentDocumentSchema } from '@platform/utils/content-document-schema/content-document-schema';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import {
  ACTION_OUTCOME,
  type TActionResult,
  type TOutcome,
} from '@shinefold/config';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import type { TContentDocumentLastSave } from '@shinefold/db/queries/content-documents';
import { isOneOf } from '@shinefold/utils/primitives';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { keys } from 'remeda';
import { z } from 'zod';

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

const refused = (
  reason: TContentDraftSaveRefusal,
): TSaveContentDraftResult => ({
  outcome: ACTION_OUTCOME.REFUSED,
  reason,
});

const changedElsewhere = ({
  revision,
  updatedAt,
  updatedByName,
}: TContentDocumentLastSave): TSaveContentDraftResult => ({
  outcome: ACTION_OUTCOME.REFUSED,
  reason: CONTENT_DRAFT_SAVE_REFUSAL.CHANGED_ELSEWHERE,
  values: {
    revision,
    savedAt: updatedAt.getTime(),
    ...(updatedByName && { savedBy: updatedByName }),
  },
});

export const saveContentDraftAction = async (
  tenantId: string,
  section: TEditableContentSection,
  documentId: string,
  input: TSaveContentDraftInput,
): Promise<TSaveContentDraftResult> => {
  const { tenant, membership } = await requireContentEditor(tenantId);
  const parsed =
    isOneOf(keys(CONTENT_SECTION_EDITORS), section) &&
    saveInputSchema(section, documentId).safeParse(input);
  if (!parsed || !parsed.success) {
    return refused(CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND);
  }

  if (tenant.isArchived) return refused(CONTENT_DRAFT_SAVE_REFUSAL.ARCHIVED);

  const { document, revision } = parsed.data;

  try {
    const saved = await queries.contentDocuments.saveContentDocumentDraft(
      tenant.id,
      document,
      revision,
      membership.userId,
    );
    if (saved.ok) {
      return { outcome: ACTION_OUTCOME.SUCCESS, revision: saved.data.revision };
    }

    return saved.error
      ? changedElsewhere(saved.error)
      : refused(CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND);
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.SAVE_DRAFT_FAILED, {
      tenantId: tenant.id,
      documentId,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};

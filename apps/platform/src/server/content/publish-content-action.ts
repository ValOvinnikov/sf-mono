'use server';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import {
  CONTENT_PUBLISH_REFUSAL,
  type TContentPublishRefusal,
} from '@platform/constants/content-publish';
import {
  CONTENT_SECTION_EDITORS,
  type TEditableContentSection,
} from '@platform/constants/content-section-editors';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { isEditableContentSection } from '@platform/utils/content-editor-section/content-editor-section';
import { isErrorProblem } from '@platform/utils/content-field-problem/content-field-problem';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import { ACTION_OUTCOME } from '@shinefold/config';
import { SANITY_WEBHOOK_OPERATION } from '@shinefold/config/constants';
import { validateContentDocument } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { hasLength, isOneOf } from '@shinefold/utils/primitives';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { z } from 'zod';

import { changedElsewhereValues } from './changed-elsewhere-values';
import type {
  TPublishContentInput,
  TPublishContentResult,
} from './publish-content-result';
import { revalidateContent } from './revalidate-content';

const publishInputSchema = z.object({
  revision: z.number().int().nonnegative(),
});

export const publishContentAction = async (
  tenantId: string,
  section: TEditableContentSection,
  documentId: string,
  input: TPublishContentInput,
): Promise<TPublishContentResult> => {
  const refuse = (reason: TContentPublishRefusal) => {
    logger.warn(CONTENT_EDITOR_LOG.PUBLISH_REFUSED, {
      tenantId,
      documentId,
      reason,
    });
    return refusedOutcome(reason);
  };

  const parsed = publishInputSchema.safeParse(input);
  if (
    !tenantIdSchema.safeParse(tenantId).success ||
    !isEditableContentSection(section) ||
    !parsed.success
  ) {
    return refuse(CONTENT_PUBLISH_REFUSAL.NOT_FOUND);
  }

  const { tenant, membership } = await requireContentEditor(tenantId);
  if (tenant.isArchived) return refuse(CONTENT_PUBLISH_REFUSAL.ARCHIVED);

  const { revision } = parsed.data;

  try {
    const [entry, context] = await Promise.all([
      queries.contentDocuments.getContentDocument(
        tenant.id,
        documentId,
        CONTENT_COPY.DRAFT,
      ),
      buildContentModelContext(tenant),
    ]);
    if (
      !entry ||
      !isOneOf(CONTENT_SECTION_EDITORS[section].types, entry.document._type)
    ) {
      return refuse(CONTENT_PUBLISH_REFUSAL.NOT_FOUND);
    }

    const problems =
      entry.revision === revision
        ? validateContentDocument(entry.document, context).filter(
            isErrorProblem,
          )
        : [];
    if (hasLength(problems)) {
      return { outcome: ACTION_OUTCOME.INVALID, problems };
    }

    const published = await queries.contentDocuments.publishContentDocument(
      tenant.id,
      documentId,
      revision,
      membership.userId,
    );
    if (!published.ok) {
      return published.error
        ? refusedOutcome(
            CONTENT_PUBLISH_REFUSAL.CHANGED_ELSEWHERE,
            changedElsewhereValues(published.error),
          )
        : refusedOutcome(CONTENT_PUBLISH_REFUSAL.NOTHING_TO_PUBLISH);
    }

    const { before, after } = published.data;
    await revalidateContent({
      tenantId: tenant.id,
      operation: before
        ? SANITY_WEBHOOK_OPERATION.UPDATE
        : SANITY_WEBHOOK_OPERATION.CREATE,
      before: before ?? null,
      after,
    });

    return {
      outcome: ACTION_OUTCOME.SUCCESS,
      revision: published.data.revision,
    };
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.PUBLISH_FAILED, {
      tenantId: tenant.id,
      documentId,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};

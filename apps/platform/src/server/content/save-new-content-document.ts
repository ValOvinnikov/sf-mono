import 'server-only';

import type { CONTENT_DOCUMENT_LOG } from '@platform/constants/content-list';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import type { TContentDocument } from '@shinefold/config/types';
import type { TValueOf } from '@shinefold/config/utils';
import { queries } from '@shinefold/db';
import { toOutcome } from '@shinefold/utils/to-outcome';

import type { TNewContentDocumentResult } from './content-document-action-input';

type TNewContentDocumentWrite = {
  tenantId: string;
  userId: string;
  buildDocument: (id: string) => Promise<TContentDocument>;
  failureEvent: TValueOf<typeof CONTENT_DOCUMENT_LOG>;
};

export const saveNewContentDocument = async ({
  tenantId,
  userId,
  buildDocument,
  failureEvent,
}: TNewContentDocumentWrite): Promise<TNewContentDocumentResult> => {
  const id = crypto.randomUUID();

  try {
    const result = await queries.contentDocuments.saveContentDocumentDraft(
      tenantId,
      await buildDocument(id),
      undefined,
      userId,
    );
    if (!result.ok) {
      logger.error(failureEvent, { tenantId, documentId: id });
      return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
    }

    return { outcome: ACTION_OUTCOME.SUCCESS, id };
  } catch (error) {
    logger.error(failureEvent, {
      tenantId,
      documentId: id,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};

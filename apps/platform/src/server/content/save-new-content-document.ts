import 'server-only';

import { CONTENT_DOCUMENT_LOG } from '@platform/constants/content-list';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import type { TValueOf } from '@shinefold/config/utils';
import { queries } from '@shinefold/db';
import { isUndefined } from '@shinefold/utils/primitives';
import { toOutcome } from '@shinefold/utils/to-outcome';

import type { TNewContentDocumentResult } from './content-document-action-input';
import { discardOrphanPageTemplate } from './discard-orphan-page-template';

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
  let document: TMaybeUndefined<TContentDocument>;
  const fail = async (error?: unknown) => {
    logger.error(failureEvent, {
      tenantId,
      documentId: id,
      ...(!isUndefined(error) && toLoggableError(error)),
    });
    try {
      if (document) await discardOrphanPageTemplate(tenantId, userId, document);
    } catch (discardError) {
      logger.error(CONTENT_DOCUMENT_LOG.TEMPLATE_DISCARD_FAILED, {
        tenantId,
        documentId: id,
        ...toLoggableError(discardError),
      });
    }
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  };

  try {
    document = await buildDocument(id);
    const result = await queries.contentDocuments.saveContentDocumentDraft(
      tenantId,
      document,
      undefined,
      userId,
    );
    if (!result.ok) return await fail();

    return { outcome: ACTION_OUTCOME.SUCCESS, id };
  } catch (error) {
    return fail(error);
  }
};

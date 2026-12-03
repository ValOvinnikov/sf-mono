'use server';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { queries } from '@shinefold/db';

import type {
  TRevertContentInput,
  TRevertContentResult,
} from './revert-content-result';
import { runContentRevert } from './run-content-revert';

export const discardContentChangesAction = async (
  tenantId: string,
  section: string,
  documentId: string,
  input: TRevertContentInput,
): Promise<TRevertContentResult> =>
  runContentRevert({
    tenantId,
    section,
    documentId,
    input,
    failureEvent: CONTENT_EDITOR_LOG.DISCARD_DRAFT_FAILED,
    canRevert: () => true,
    revert: ({ tenantId: siteId, documentId: id, revision, userId }) =>
      queries.contentDocuments.discardContentDocumentDraft(
        siteId,
        id,
        revision,
        userId,
      ),
  });

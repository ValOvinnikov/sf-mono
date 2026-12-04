'use server';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { queries } from '@shinefold/db';

import type { TContentRevisionInput } from './admit-content-revision-action';
import type { TRevertContentResult } from './revert-content-result';
import { runContentRevert } from './run-content-revert';

export const discardContentChangesAction = async (
  tenantId: string,
  section: TEditableContentSection,
  documentId: string,
  input: TContentRevisionInput,
): Promise<TRevertContentResult> =>
  runContentRevert({
    tenantId,
    section,
    documentId,
    input,
    failureEvent: CONTENT_EDITOR_LOG.DISCARD_DRAFT_FAILED,
    action: CONTENT_ACTION.DISCARD,
    canRevert: () => true,
    revert: ({ tenantId: siteId, documentId: id, revision, userId }) =>
      queries.contentDocuments.discardContentDocumentDraft(
        siteId,
        id,
        revision,
        userId,
      ),
  });

'use server';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { SANITY_WEBHOOK_OPERATION } from '@shinefold/config/constants';
import { isPermanentContentType } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';

import { revalidateContent } from './revalidate-content';
import type {
  TRevertContentInput,
  TRevertContentResult,
} from './revert-content-result';
import { runContentRevert } from './run-content-revert';

export const unpublishContentAction = async (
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
    failureEvent: CONTENT_EDITOR_LOG.UNPUBLISH_FAILED,
    canRevert: (type) => !isPermanentContentType(type),
    revert: async (target) => {
      const unpublished =
        await queries.contentDocuments.unpublishContentDocument(
          target.tenantId,
          target.documentId,
          target.revision,
          target.userId,
        );
      if (unpublished.ok) {
        await revalidateContent({
          tenantId: target.tenantId,
          operation: SANITY_WEBHOOK_OPERATION.DELETE,
          before: unpublished.data.published,
          after: null,
        });
      }

      return unpublished;
    },
  });

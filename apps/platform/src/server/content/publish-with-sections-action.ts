'use server';

import { CONTENT_SECTION } from '@platform/constants/content-editor';

import { sharedChangesCheck } from './publish-set/find-shared-changes';
import { publishDocumentSet } from './publish-set/publish-document-set';
import type {
  TPublishSetInput,
  TPublishSetResult,
} from './publish-set/publish-set-types';
import { runPagePublishSet } from './publish-set/run-page-publish-set';

export const publishWithSectionsAction = async (
  tenantId: string,
  documentId: string,
  input: TPublishSetInput,
): Promise<TPublishSetResult> =>
  runPagePublishSet(
    { tenantId, section: CONTENT_SECTION.PAGES, documentId },
    input,
    async ({ tenant, userId, input: admitted, context, set }) =>
      publishDocumentSet({
        tenantId: tenant.id,
        userId,
        set,
        context,
        checks: admitted.isEverywhere ? [] : [sharedChangesCheck(tenant)],
      }),
  );

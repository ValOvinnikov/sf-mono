'use server';

import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { ACTION_OUTCOME } from '@shinefold/config';
import { hasLength } from '@shinefold/utils/primitives';

import { copySharedMembers } from './publish-set/copy-shared-members';
import { findSharedChanges } from './publish-set/find-shared-changes';
import {
  documentSetProblems,
  publishDocumentSet,
  staleDocumentRefusal,
} from './publish-set/publish-document-set';
import type {
  TPublishSetInput,
  TPublishSetResult,
} from './publish-set/publish-set-types';
import { runPagePublishSet } from './publish-set/run-page-publish-set';

export const copySectionsForPageAction = async (
  tenantId: string,
  documentId: string,
  input: TPublishSetInput,
): Promise<TPublishSetResult> =>
  runPagePublishSet(
    { tenantId, section: CONTENT_SECTION.PAGES, documentId },
    input,
    async ({ tenant, userId, context, set }) => {
      const problems = documentSetProblems(set, context);
      if (hasLength(problems)) {
        return { outcome: ACTION_OUTCOME.INVALID, problems };
      }
      const stale = staleDocumentRefusal(set);
      if (stale) return stale;

      const sharedChanges = await findSharedChanges({ tenant, set });
      const copied = await copySharedMembers({
        tenantId: tenant.id,
        userId,
        set,
        sharedIds: new Set(sharedChanges.map(({ id }) => id)),
      });
      if (!copied.ok) return copied.error;

      return publishDocumentSet({
        tenantId: tenant.id,
        userId,
        set: copied.data,
        context,
      });
    },
  );

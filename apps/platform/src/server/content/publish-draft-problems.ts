import 'server-only';

import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { isErrorProblem } from '@platform/utils/content-field-problem/content-field-problem';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import {
  type TContentProblem,
  validateContentDocument,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';

/** The draft's blocking problems, or `undefined` when there is no draft to publish. */
export const readPublishDraftProblems = async (
  tenant: TPlatformTenant,
  documentId: string,
  revision: number,
): Promise<TMaybeUndefined<TContentProblem[]>> => {
  const draft = await queries.contentDocuments.getContentDocumentDraft(
    tenant.id,
    documentId,
  );
  if (!draft) return undefined;

  return draft.revision === revision
    ? validateContentDocument(
        draft.document,
        await buildContentModelContext(tenant),
      ).filter(isErrorProblem)
    : [];
};

import 'server-only';

import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { isErrorProblem } from '@platform/utils/content-field-problem/content-field-problem';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import {
  type TContentProblem,
  validateContentDocument,
} from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';

export const blockingContentProblems = async (
  tenant: TPlatformTenant,
  document: TContentDocument,
): Promise<TContentProblem[]> =>
  validateContentDocument(
    document,
    await buildContentModelContext(tenant),
  ).filter(isErrorProblem);

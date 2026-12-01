import { isr } from '@shinefold/service/sanity/query/isr';
import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';

import { postRelatedModuleQuery } from './query';
import { toPostRelatedModuleDocument } from './transformer';
import type { TPostRelatedModuleDocument } from './types';

export async function getPostRelatedModuleDocument(
  id: string,
  tenant: TTenantContentContext,
): Promise<TPostRelatedModuleDocument> {
  const raw = await runQuery(postRelatedModuleQuery, {
    parameters: { id },
    tenant,
    ...isr(['modules:postRelated', `module:${id}`], tenant),
  });

  return toPostRelatedModuleDocument(raw);
}

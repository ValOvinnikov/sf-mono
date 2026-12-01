import { isr } from '@shinefold/service/sanity/query/isr';
import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';

import { sectionPagesModuleQuery } from './query';
import { toSectionPagesModuleDocument } from './transformer';
import type { TSectionPagesModuleDocument } from './types';

export async function getSectionPagesModuleDocument(
  id: string,
  tenant: TTenantContentContext,
): Promise<TSectionPagesModuleDocument> {
  const raw = await runQuery(sectionPagesModuleQuery, {
    parameters: { id },
    tenant,
    ...isr(['modules:sectionPages', `module:${id}`], tenant),
  });

  return toSectionPagesModuleDocument(raw);
}

import { isr } from '@shinefold/service/sanity/query/isr';
import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';

import { sectionPagesQuery } from './query';
import { toSectionPageCards } from './transformer';
import type { TSectionPageCard } from './types';

export async function getSectionPages(
  parentId: string,
  parentPath: string,
  tenant: TTenantContentContext,
): Promise<TSectionPageCard[]> {
  const raw = await runQuery(sectionPagesQuery, {
    parameters: { parentId },
    tenant,
    ...isr(['page_landing'], tenant),
  });

  return toSectionPageCards(raw, parentPath);
}

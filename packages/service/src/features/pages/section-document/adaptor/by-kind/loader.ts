import type { TMaybeUndefined } from '@shinefold/config';
import { isr } from '@shinefold/service/sanity/query/isr';
import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';

import { sectionDocumentByKindQuery } from './query';
import { toSectionDocumentLink } from './transformer';
import type { TSectionDocumentKind, TSectionDocumentLink } from './types';

export async function getSectionDocumentByKind(
  kind: TSectionDocumentKind,
  tenant: TTenantContentContext,
): Promise<TMaybeUndefined<TSectionDocumentLink>> {
  const raw = await runQuery(sectionDocumentByKindQuery, {
    parameters: { kind },
    tenant,
    ...isr(
      ['page_privacyDocument', 'page_legalDocument', 'page_cookieStatement'],
      tenant,
    ),
  });
  if (!raw) return undefined;

  return toSectionDocumentLink(raw);
}

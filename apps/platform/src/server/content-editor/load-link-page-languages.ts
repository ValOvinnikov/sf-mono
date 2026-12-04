import 'server-only';

import { listPageLanguages } from '@platform/server/content/list-page-languages';
import {
  linkNotedPageId,
  type TPageLanguages,
} from '@platform/utils/link-page-languages/link-page-languages';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TReferencedDocuments } from '@platform/utils/reference-candidate/reference-candidate';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';

export const loadLinkPageLanguages = async (
  { id: tenantId, locale }: Pick<TPlatformTenant, 'id' | 'locale'>,
  document: TContentDocument,
  referencedDocuments: TReferencedDocuments,
  offered: readonly TLocaleIsoCode[],
): Promise<TMaybeUndefined<TPageLanguages>> => {
  const pageId = linkNotedPageId(document, referencedDocuments, offered);

  return pageId
    ? { pageId, languages: await listPageLanguages(tenantId, pageId, locale) }
    : undefined;
};

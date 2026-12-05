import 'server-only';

import { menuLinkMembers } from '@platform/utils/menu-items/menu-link-members';
import type { TMenuLinks } from '@platform/utils/menu-items/menu-link-row';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { indexBy } from 'remeda';

import { loadDocumentsReferencedBy } from './load-referenced-documents';

export const loadMenuLinks = async (
  tenant: Pick<TPlatformTenant, 'id' | 'locale'>,
  document: TContentDocument,
): Promise<TMenuLinks> => {
  const ids = menuLinkMembers(document).map(({ id }) => id);
  if (!hasArrayGotItems(ids)) return { links: {}, pages: {} };

  const entries = await queries.contentDocuments.getContentDocuments(
    tenant.id,
    ids,
    CONTENT_COPY.DRAFT,
  );
  const links = entries.map(({ document: link }) => link);

  return {
    links: indexBy(links, ({ _id }) => _id),
    pages: await loadDocumentsReferencedBy(tenant, links),
  };
};

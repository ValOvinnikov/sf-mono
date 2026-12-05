import 'server-only';

import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { inPlaceTypesOf } from '@platform/utils/content-editor-section/content-editor-section';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { sectionMembers } from '@platform/utils/section-members/section-members';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { indexBy } from 'remeda';

import { gatherPublishSets } from './gather-publish-set';
import type { TPublishDocumentSet } from './publish-set-types';

export const loadGuidePublishSets = async (
  tenant: Pick<TPlatformTenant, 'id' | 'locale'>,
  pages: readonly TPageTreeRow[],
  revisions: Readonly<Record<string, number>>,
): Promise<TPublishDocumentSet[]> => {
  const entries = indexBy(
    await queries.contentDocuments.getContentDocuments(
      tenant.id,
      pages.map(({ id }) => id),
      CONTENT_COPY.DRAFT,
    ),
    ({ document }) => document._id,
  );

  return gatherPublishSets({
    tenant,
    roots: pages.flatMap(({ id }) => {
      const entry = entries[id];
      if (!entry) return [];
      const { document, revision: storedRevision, updatedAt } = entry;
      return [
        {
          root: {
            id,
            revision: revisions[id] ?? storedRevision,
            document,
            stored: { revision: storedRevision, updatedAt },
          },
          members: sectionMembers(document),
        },
      ];
    }),
    memberTypes: inPlaceTypesOf(CONTENT_SECTION.PAGES),
  });
};

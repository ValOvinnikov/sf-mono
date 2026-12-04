import 'server-only';

import { listContentRows } from '@platform/server/content-editor/list-content-rows';
import { contentTitleText } from '@platform/utils/content-document-title/content-document-title';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TSectionMember } from '@platform/utils/section-members/section-members';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { indexBy } from 'remeda';

import type {
  TPublishDocumentSet,
  TPublishSetDocument,
  TPublishSetMember,
} from './publish-set-types';

type TPublishSetGathering = {
  tenant: Pick<TPlatformTenant, 'id' | 'locale'>;
  root: TPublishSetDocument;
  members: readonly TSectionMember[];
  memberTypes: readonly string[];
  memberRevisions: Readonly<Record<string, number>>;
};

const readMemberDrafts = (
  tenantId: string,
  members: readonly TSectionMember[],
) =>
  queries.contentDocuments.getContentDocuments(
    tenantId,
    members.map(({ id }) => id),
    CONTENT_COPY.DRAFT,
  );

export const gatherPublishSet = async ({
  tenant,
  root,
  members,
  memberTypes,
  memberRevisions,
}: TPublishSetGathering): Promise<TPublishDocumentSet> => {
  const [rows, drafts] = await Promise.all([
    listContentRows(tenant.id, [root.document._type, ...memberTypes]),
    readMemberDrafts(tenant.id, members),
  ]);
  const rowById = indexBy(rows, ({ id }) => id);
  const draftById = indexBy(drafts, ({ document }) => document._id);

  return {
    root: { ...root, hasDraft: Boolean(rowById[root.id]?.hasDraft) },
    members: members.flatMap((member): TPublishSetMember[] => {
      const row = rowById[member.id];
      const draft = draftById[member.id];
      if (!row?.hasDraft || !draft) return [];

      return [
        {
          ...member,
          document: draft.document,
          revision: memberRevisions[member.id] ?? draft.revision,
          stored: { revision: draft.revision, updatedAt: draft.updatedAt },
          title: contentTitleText(row.title, tenant.locale),
        },
      ];
    }),
  };
};

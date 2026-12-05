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

type TPublishSetRoot = {
  root: TPublishSetDocument;
  members: readonly TSectionMember[];
};

type TPublishSetsGathering = {
  tenant: Pick<TPlatformTenant, 'id' | 'locale'>;
  roots: readonly TPublishSetRoot[];
  memberTypes: readonly string[];
  memberRevisions?: Readonly<Record<string, number>>;
};

type TPublishSetGathering = Omit<TPublishSetsGathering, 'roots'> &
  TPublishSetRoot;

const loadPublishSetBuilder = async ({
  tenant,
  roots,
  memberTypes,
  memberRevisions = {},
}: TPublishSetsGathering) => {
  const rootTypes = roots.map(({ root }) => root.document._type);
  const memberIds = roots.flatMap(({ members }) => members.map(({ id }) => id));
  const [rows, drafts] = await Promise.all([
    listContentRows(tenant.id, [...new Set([...rootTypes, ...memberTypes])]),
    queries.contentDocuments.getContentDocuments(
      tenant.id,
      [...new Set(memberIds)],
      CONTENT_COPY.DRAFT,
    ),
  ]);
  const rowById = indexBy(rows, ({ id }) => id);
  const draftById = indexBy(drafts, ({ document }) => document._id);

  return ({ root, members }: TPublishSetRoot): TPublishDocumentSet => ({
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
  });
};

export const gatherPublishSets = async (
  gathering: TPublishSetsGathering,
): Promise<TPublishDocumentSet[]> => {
  const toSet = await loadPublishSetBuilder(gathering);
  return gathering.roots.map((root) => toSet(root));
};

export const gatherPublishSet = async ({
  root,
  members,
  ...gathering
}: TPublishSetGathering): Promise<TPublishDocumentSet> => {
  const toSet = await loadPublishSetBuilder({
    ...gathering,
    roots: [{ root, members }],
  });
  return toSet({ root, members });
};

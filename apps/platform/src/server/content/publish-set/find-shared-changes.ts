import 'server-only';

import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import { documentTitlePathsByType } from '@platform/server/content-editor/list-content-rows';
import {
  loadOwnIds,
  otherPageGroups,
  SECTION_HOLDER_TYPES,
} from '@platform/server/content-editor/load-module-section-uses';
import { contentTitleText } from '@platform/utils/content-document-title/content-document-title';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { ACTION_OUTCOME } from '@shinefold/config';
import { contentTypes } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import type { TContentDocumentListRow } from '@shinefold/db/queries/content-documents';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { sortBy } from 'remeda';

import type { TPublishSetCheck } from './publish-document-set';
import type {
  TPublishDocumentSet,
  TSharedChange,
  TSharedChangePage,
} from './publish-set-types';

type TSharedChangeLookup = {
  tenant: Pick<TPlatformTenant, 'id' | 'locale'>;
  set: TPublishDocumentSet;
};

export const representativePage = (
  rows: readonly TContentDocumentListRow[],
  { locale }: TSharedChangeLookup['tenant'],
): TSharedChangePage[] => {
  const [row] = sortBy(rows, ({ language }) =>
    !language || language === locale ? 0 : 1,
  );

  return row
    ? [
        {
          id: row.id,
          type: row.type,
          title: contentTitleText(row.title, locale),
        },
      ]
    : [];
};

type TSharedChangeScope = {
  holderTypes: readonly string[];
  loadOwnIds: (
    tenantId: string,
    rootId: string,
  ) => Promise<ReadonlySet<string>>;
};

const SECTION_SCOPE: TSharedChangeScope = {
  holderTypes: SECTION_HOLDER_TYPES,
  loadOwnIds,
};

const LINK_SCOPE: TSharedChangeScope = {
  holderTypes: contentTypes.map(({ name }) => name),
  loadOwnIds: async (_tenantId, rootId) => new Set([rootId]),
};

export const findSharedChanges = async (
  { tenant, set: { root, members } }: TSharedChangeLookup,
  { holderTypes, loadOwnIds: loadOwn }: TSharedChangeScope = SECTION_SCOPE,
): Promise<TSharedChange[]> => {
  if (!hasArrayGotItems(members)) return [];

  const [uses, ownIds] = await Promise.all([
    queries.contentDocuments.listContentDocumentUses(
      tenant.id,
      members.map(({ id }) => id),
      CONTENT_COPY.PUBLISHED,
      documentTitlePathsByType(holderTypes),
    ),
    loadOwn(tenant.id, root.id),
  ]);

  return members.flatMap(({ id, title, document: { _type: type } }) => {
    const use = uses[id];
    const pages = use
      ? otherPageGroups(use, ownIds, holderTypes).flatMap((group) =>
          representativePage(group, tenant),
        )
      : [];

    return hasArrayGotItems(pages) ? [{ id, type, title, pages }] : [];
  });
};

const toSharedChangesCheck =
  (
    scope: TSharedChangeScope,
  ): ((tenant: TSharedChangeLookup['tenant']) => TPublishSetCheck) =>
  (tenant) =>
  async (set) => {
    const sharedChanges = await findSharedChanges({ tenant, set }, scope);

    return hasArrayGotItems(sharedChanges)
      ? {
          outcome: ACTION_OUTCOME.REFUSED,
          reason: CONTENT_PUBLISH_REFUSAL.SHARED_CHANGES,
          sharedChanges,
        }
      : undefined;
  };

export const sharedChangesCheck = toSharedChangesCheck(SECTION_SCOPE);

export const sharedLinkChangesCheck = toSharedChangesCheck(LINK_SCOPE);

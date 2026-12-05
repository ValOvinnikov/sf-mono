import 'server-only';

import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import { documentTitlePathsByType } from '@platform/server/content-editor/list-content-rows';
import {
  loadOwnIds,
  otherPageGroups,
  SECTION_HOLDER_TYPES,
} from '@platform/server/content-editor/load-module-section-uses';
import {
  loadModuleUses,
  representativePage,
} from '@platform/server/content-editor/module-uses';
import { contentDocumentTitle } from '@platform/utils/content-document-title/content-document-title';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { ACTION_OUTCOME } from '@shinefold/config';
import { contentTypes } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { hasArrayGotItems } from '@shinefold/utils/primitives';

import type { TPublishSetCheck } from './publish-document-set';
import type {
  TPublishDocumentSet,
  TPublishSetResult,
  TSharedChange,
} from './publish-set-types';

type TSharedChangeLookup = {
  tenant: Pick<TPlatformTenant, 'id' | 'locale'>;
  set: TPublishDocumentSet;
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

const findModuleChanges = async ({
  tenant,
  set: { root },
}: TSharedChangeLookup): Promise<TSharedChange[]> => {
  const { pages } = await loadModuleUses(
    tenant.id,
    root.id,
    CONTENT_COPY.PUBLISHED,
    tenant.locale,
  );
  const { document } = root;

  return hasArrayGotItems(pages)
    ? [
        {
          id: root.id,
          type: document._type,
          title: contentDocumentTitle(document, tenant.locale),
          pages,
        },
      ]
    : [];
};

const toSharedChangesCheck =
  (find: (lookup: TSharedChangeLookup) => Promise<TSharedChange[]>) =>
  (tenant: TSharedChangeLookup['tenant']): TPublishSetCheck =>
  async (set): Promise<TMaybeUndefined<TPublishSetResult>> => {
    const sharedChanges = await find({ tenant, set });

    return hasArrayGotItems(sharedChanges)
      ? {
          outcome: ACTION_OUTCOME.REFUSED,
          reason: CONTENT_PUBLISH_REFUSAL.SHARED_CHANGES,
          sharedChanges,
        }
      : undefined;
  };

export const sharedChangesCheck = toSharedChangesCheck((lookup) =>
  findSharedChanges(lookup, SECTION_SCOPE),
);

export const sharedLinkChangesCheck = toSharedChangesCheck((lookup) =>
  findSharedChanges(lookup, LINK_SCOPE),
);

export const moduleUsesCheck = toSharedChangesCheck(findModuleChanges);

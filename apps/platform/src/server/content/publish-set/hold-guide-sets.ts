import 'server-only';

import { GUIDE_PUBLISH_HOLD } from '@platform/constants/guide';
import type { TUnpublishedGuidePage } from '@platform/server/content/publish-guide-result';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TContentModelContext } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isDefined } from 'remeda';

import { findSharedChanges } from './find-shared-changes';
import { documentSetProblems } from './publish-document-set';
import type { TPublishDocumentSet } from './publish-set-types';

type TGuideSetsHolding = {
  tenant: Pick<TPlatformTenant, 'id' | 'locale'>;
  sets: readonly TPublishDocumentSet[];
  context: TContentModelContext;
};

const holdOf = async (
  { tenant, context }: Omit<TGuideSetsHolding, 'sets'>,
  set: TPublishDocumentSet,
): Promise<TMaybeUndefined<TUnpublishedGuidePage>> => {
  const { id } = set.root;
  const problems = documentSetProblems(set, context);
  if (problems.length) {
    return { id, hold: GUIDE_PUBLISH_HOLD.PROBLEMS, count: problems.length };
  }
  const sharedChanges = await findSharedChanges({ tenant, set });
  const pageIds = new Set(
    sharedChanges.flatMap(({ pages }) => pages.map((page) => page.id)),
  );
  return pageIds.size
    ? { id, hold: GUIDE_PUBLISH_HOLD.SHARED_CHANGES, count: pageIds.size }
    : undefined;
};

export const holdGuideSets = async ({
  sets,
  ...holding
}: TGuideSetsHolding) => {
  const holds = await Promise.all(sets.map((set) => holdOf(holding, set)));
  const unpublished = holds.filter(isDefined);
  const heldIds = new Set(unpublished.map(({ id }) => id));
  return {
    ready: sets.filter(({ root }) => !heldIds.has(root.id)),
    unpublished,
  };
};

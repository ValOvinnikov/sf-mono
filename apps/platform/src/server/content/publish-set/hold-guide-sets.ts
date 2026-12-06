import 'server-only';

import type { TPublishCheckFailure } from '@platform/server/content/publish-content-result';
import type { TUnpublishedGuidePage } from '@platform/server/content/publish-guide-result';
import { isErrorProblem } from '@platform/utils/content-field-problem/content-field-problem';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { isOutcomeInvalid } from '@shinefold/config';
import type { TContentModelContext } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { errorResult, okResult, type TResult } from '@shinefold/utils';
import { isDefined } from 'remeda';

import { checkDocumentSet } from './check-document-set';
import type { TPublishDocumentSet } from './publish-set-types';

type TGuideSetsHolding = {
  tenant: Pick<TPlatformTenant, 'id' | 'locale'>;
  sets: readonly TPublishDocumentSet[];
  context: TContentModelContext;
};

type TGuideSetHold = TResult<
  TMaybeUndefined<TUnpublishedGuidePage>,
  TPublishCheckFailure
>;

const holdOf = async (
  { tenant, context }: Omit<TGuideSetsHolding, 'sets'>,
  set: TPublishDocumentSet,
): Promise<TGuideSetHold> => {
  const { id } = set.root;
  const checked = await checkDocumentSet(tenant.id, set, context);
  if (!checked.ok) {
    const { error } = checked;
    return isOutcomeInvalid(error)
      ? okResult({
          id,
          count: error.problems.filter(isErrorProblem).length,
        })
      : errorResult(error);
  }
  return okResult(undefined);
};

export const holdGuideSets = async ({
  sets,
  ...holding
}: TGuideSetsHolding) => {
  const holds = await Promise.all(sets.map((set) => holdOf(holding, set)));
  const failed = holds.find((hold) => !hold.ok);
  if (failed && !failed.ok) return errorResult(failed.error);

  const unpublished = holds.flatMap((hold) => (hold.ok ? [hold.data] : []));
  const held = unpublished.filter(isDefined);
  const heldIds = new Set(held.map(({ id }) => id));
  return okResult({
    ready: sets.filter(({ root }) => !heldIds.has(root.id)),
    unpublished: held,
  });
};

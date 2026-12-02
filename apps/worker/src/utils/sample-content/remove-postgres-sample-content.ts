import type { TLocaleIsoCode } from '@shinefold/config/constants';
import {
  listStarterContent,
  removeStarterContent,
  type TContentDocumentCopies,
} from '@shinefold/db/queries/content-documents';
import { isUndefined } from '@shinefold/utils/primitives';
import { errorResult, okResult, type TResult } from '@shinefold/utils/result';

import { planSampleContentRemoval } from './plan-sample-content-removal';
import {
  type TRemoveSampleContentResult,
  toRemovalResult,
} from './sample-content-removal-result';
import type { TSampleDocument } from './sample-document';

function toSampleDocument({
  id,
  revision,
  draft,
  published,
}: TContentDocumentCopies): TSampleDocument<number> {
  return {
    id,
    revision,
    copies: [published, draft].flatMap((copy) => (copy ? [copy] : [])),
  };
}

export async function removePostgresSampleContent(
  tenantId: string,
  locale: TLocaleIsoCode,
): Promise<TResult<TRemoveSampleContentResult, undefined>> {
  const { starterDocuments, referrers } = await listStarterContent(tenantId);
  const plan = planSampleContentRemoval({
    starterDocuments: starterDocuments.map(toSampleDocument),
    editedIds: new Set(
      starterDocuments.filter(({ isEdited }) => isEdited).map(({ id }) => id),
    ),
    referrers: referrers.map(toSampleDocument),
    locale,
  });
  const { removals, unlinks } = plan;

  const changedPublishedCopies = await removeStarterContent({
    tenantId,
    unlinks,
    removals,
  });
  if (isUndefined(changedPublishedCopies)) return errorResult();

  return okResult({ ...toRemovalResult(plan), changedPublishedCopies });
}

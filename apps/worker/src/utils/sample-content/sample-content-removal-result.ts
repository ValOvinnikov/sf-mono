import type { TChangedPublishedCopy } from '@shinefold/db/queries/content-documents';

import type { TKeptSample } from './kept-samples';
import type { TSampleContentRemovalPlan } from './plan-sample-content-removal';

export type TRemoveSampleContentResult = {
  removed: string[];
  keptEdited: TKeptSample[];
  keptReferenced: TKeptSample[];
  changedPublishedCopies?: TChangedPublishedCopy[];
};

export function toRemovalResult<TRevision>({
  removals,
  keptEdited,
  keptReferenced,
}: TSampleContentRemovalPlan<TRevision>): TRemoveSampleContentResult {
  return {
    removed: removals.map(({ documentId }) => documentId),
    keptEdited,
    keptReferenced,
  };
}

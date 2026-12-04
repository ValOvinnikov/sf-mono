import { CONTENT_DRAFT_SAVE_STATE } from '@platform/constants/content-draft-save';
import { changedGuidePages } from '@platform/utils/guide/guide';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';

import type { TGuidePageDraft } from './use-guide-page-draft';

export const guideChangeCount = (
  guide: TPageTreeRow,
  { draftSave }: TGuidePageDraft,
) => {
  const changed = new Set(changedGuidePages(guide).map(({ id }) => id));
  const hasTopChanged =
    draftSave.state !== CONTENT_DRAFT_SAVE_STATE.SAVED ||
    (Boolean(draftSave.savedAt) && !draftSave.matchesPublished);
  if (hasTopChanged) changed.add(guide.id);
  return changed.size;
};

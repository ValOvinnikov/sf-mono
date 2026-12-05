import { changedGuidePages, guidePages } from '@platform/utils/guide/guide';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';

import type { TGuidePageSave } from './use-guide-publish-state';

export const guidePublishPages = (
  guide: TPageTreeRow,
  saves: Readonly<Record<string, TGuidePageSave>>,
): TPageTreeRow[] => {
  const changedIds = new Set(changedGuidePages(guide).map(({ id }) => id));
  return [guide, ...guidePages(guide)].filter(
    ({ id }) => saves[id]?.hasDraft ?? changedIds.has(id),
  );
};

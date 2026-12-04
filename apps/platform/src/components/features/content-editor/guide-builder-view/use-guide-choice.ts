import { GUIDE_SEARCH_PARAM } from '@platform/constants/guide';
import { guidePages } from '@platform/utils/guide/guide';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useState } from 'react';

export const useGuideChoice = (
  guide: TPageTreeRow,
  chosenPageId: TMaybeUndefined<string>,
) => {
  const [chosenId, setChosenId] = useState(chosenPageId);
  const chosen =
    [guide, ...guidePages(guide)].find(({ id }) => id === chosenId) ?? guide;

  const choose = (id: string) => {
    setChosenId(id);
    const url = new URL(window.location.href);
    url.searchParams.set(GUIDE_SEARCH_PARAM.PAGE, id);
    window.history.replaceState(null, '', url);
  };

  return { chosen, choose };
};

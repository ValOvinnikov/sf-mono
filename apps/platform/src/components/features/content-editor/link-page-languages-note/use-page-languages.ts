'use client';

import { listPageLanguagesAction } from '@platform/server/content/list-page-languages-action';
import type { TPageLanguages } from '@platform/utils/link-page-languages/link-page-languages';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useEffect, useState } from 'react';

export const usePageLanguages = (
  tenantId: string,
  pageId: TMaybeUndefined<string>,
  initial: TMaybeUndefined<TPageLanguages>,
): TMaybeUndefined<readonly TLocaleIsoCode[]> => {
  const [loaded, setLoaded] = useState(initial);
  const loadedPageId = loaded?.pageId;

  useEffect(() => {
    if (!pageId || pageId === loadedPageId) return;

    let isCurrent = true;
    void listPageLanguagesAction({ tenantId, pageId }).then((result) => {
      if (isCurrent && result.isLoaded) {
        setLoaded({ pageId, languages: result.languages });
      }
    });

    return () => {
      isCurrent = false;
    };
  }, [tenantId, pageId, loadedPageId]);

  return pageId && pageId === loadedPageId ? loaded?.languages : undefined;
};

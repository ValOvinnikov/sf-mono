'use client';

import { listSavedLinksAction } from '@platform/server/content/list-saved-links-action';
import type { TRichTextLink } from '@platform/server/content/rich-text-link-result';
import { useEffect, useState } from 'react';

type TSavedLinks = {
  links: readonly TRichTextLink[];
  isLoading: boolean;
  isFailed: boolean;
};

export const useSavedLinks = (tenantId: string): TSavedLinks => {
  const [savedLinks, setSavedLinks] = useState<TSavedLinks>({
    links: [],
    isLoading: true,
    isFailed: false,
  });

  useEffect(() => {
    let isCurrent = true;

    void listSavedLinksAction(tenantId).then((result) => {
      if (!isCurrent) return;
      setSavedLinks({
        links: result.isLoaded ? result.links : [],
        isLoading: false,
        isFailed: !result.isLoaded,
      });
    });

    return () => {
      isCurrent = false;
    };
  }, [tenantId]);

  return savedLinks;
};

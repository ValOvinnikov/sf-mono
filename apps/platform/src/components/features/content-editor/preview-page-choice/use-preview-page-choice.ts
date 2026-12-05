'use client';

import type { TSharedChangePage } from '@platform/server/content/publish-set/publish-set-types';
import { useUntitledContentTitle } from '@platform/utils/use-untitled-content-title/use-untitled-content-title';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useState } from 'react';

type TChosenPreviewPage = TSharedChangePage & { title: string };

export const usePreviewPageChoice = (pages: readonly TSharedChangePage[]) => {
  const untitled = useUntitledContentTitle();
  const [firstPage] = pages;
  const [pageId, choose] = useState(firstPage?.id);
  const page = pages.find(({ id }) => id === pageId) ?? firstPage;
  const chosen: TMaybeUndefined<TChosenPreviewPage> = page && {
    ...page,
    title: page.title ?? untitled(page.type),
  };

  return { chosen, choose };
};

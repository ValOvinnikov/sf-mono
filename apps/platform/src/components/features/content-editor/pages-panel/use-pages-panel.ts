import type { TGuideTreeFolding } from '@platform/components/features/content-editor/guide-tree';
import { PAGES_PANEL_FIND_FROM_PAGE_COUNT } from '@platform/constants/pages-panel';
import { filterPageTree } from '@platform/utils/filter-page-tree/filter-page-tree';
import { guidePages } from '@platform/utils/guide/guide';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { matchesTitleSearch } from '@platform/utils/title-search/title-search';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';
import type { TMaybeNull } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';
import { useLocale } from 'next-intl';
import { type UIEvent, useLayoutEffect, useRef, useState } from 'react';
import { unique } from 'remeda';

import { usePagesPanelMemory } from './pages-panel-memory';

const chapterOf = (top: TPageTreeRow, openId: string) =>
  top.children.find(
    ({ id, children }) =>
      id === openId || children.some((page) => page.id === openId),
  )?.id;

export const usePagesPanel = (top: TPageTreeRow, openId: string) => {
  const locale = useLocale();
  const titleOf = usePageTreeTitle();
  const { isHidden, rememberHidden, placeOf, rememberPlace } =
    usePagesPanelMemory();
  const remembered = placeOf(top.id);
  const openChapterId = chapterOf(top, openId);
  const [openChapterIds, setOpenChapterIds] = useState(() =>
    unique([
      ...(remembered?.openChapterIds ?? []),
      ...(openChapterId ? [openChapterId] : []),
    ]),
  );
  const [query, setQuery] = useState(remembered?.query ?? '');
  const scrollTopRef = useRef(remembered?.scrollTop ?? 0);
  const scrollRef = useRef<TMaybeNull<HTMLDivElement>>(null);
  const pageCount = guidePages(top).length;
  const search = query.trim();
  const isFinding = hasLength(search);

  useLayoutEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollTopRef.current;
  }, []);

  const remember = (
    next: Partial<{ openChapterIds: readonly string[]; query: string }>,
  ) =>
    rememberPlace(top.id, {
      openChapterIds,
      query,
      scrollTop: scrollTopRef.current,
      ...next,
    });

  const folding: TGuideTreeFolding = {
    isChapterOpen: (id) => isFinding || openChapterIds.includes(id),
    setChapterOpen: (id, isOpen) => {
      const next = isOpen
        ? unique([...openChapterIds, id])
        : openChapterIds.filter((chapterId) => chapterId !== id);
      setOpenChapterIds(next);
      remember({ openChapterIds: next });
    },
  };

  return {
    isFinding,
    folding,
    pageCount,
    shownTop: isFinding
      ? filterPageTree(top, (row) =>
          matchesTitleSearch(titleOf(row), search, locale),
        )
      : top,
    find: {
      isShown: pageCount >= PAGES_PANEL_FIND_FROM_PAGE_COUNT,
      query,
      onQueryChange: (next: string) => {
        setQuery(next);
        remember({ query: next });
      },
    },
    scroll: {
      ref: scrollRef,
      onScroll: ({ currentTarget }: UIEvent<HTMLDivElement>) => {
        scrollTopRef.current = currentTarget.scrollTop;
        remember({});
      },
    },
    isHidden,
    setIsHidden: rememberHidden,
  };
};

export type TPagesPanelFind = ReturnType<typeof usePagesPanel>['find'];

export type TPagesPanelScroll = ReturnType<typeof usePagesPanel>['scroll'];

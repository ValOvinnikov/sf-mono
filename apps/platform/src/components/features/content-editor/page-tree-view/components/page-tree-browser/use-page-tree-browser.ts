import {
  CONTENT_LIST_FILTER_STATUSES,
  CONTENT_LIST_STATUS,
  type TContentListStatus,
} from '@platform/constants/content-list';
import {
  PAGE_TREE_GROUP_COOKIE,
  PAGE_TREE_PAGE_SIZE,
  PAGE_TREE_SORT,
  type TPageTreeGroup,
  type TPageTreeSort,
} from '@platform/constants/page-tree';
import type {
  TPageTree,
  TPageTreeRow,
} from '@platform/utils/page-tree/page-tree';
import {
  asListedPages,
  countPageStatuses,
  flattenPages,
  hasPageStatus,
  matchesPageSearch,
} from '@platform/utils/page-tree-browse/page-tree-browse';
import { pageTreeGroupRows } from '@platform/utils/page-tree-group/page-tree-group';
import { slicePage } from '@platform/utils/pagination/pagination';
import { setPersistentCookie } from '@platform/utils/persistent-cookie/persistent-cookie';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useLocale } from 'next-intl';
import { useState } from 'react';

export type TPageTreeInitial = {
  group: TPageTreeGroup;
  status: TContentListStatus;
};

export type TPageTreeBrowserInput = {
  listPath: string;
  tree: TPageTree;
  initial: TPageTreeInitial;
  translationLanguage: TMaybeUndefined<TLocaleIsoCode>;
};

export const usePageTreeBrowser = ({
  tree,
  initial,
  translationLanguage,
  listPath,
}: TPageTreeBrowserInput) => {
  const locale = useLocale();
  const titleOf = usePageTreeTitle();
  const statuses: readonly TContentListStatus[] = translationLanguage
    ? [...CONTENT_LIST_FILTER_STATUSES, CONTENT_LIST_STATUS.UNTRANSLATED]
    : CONTENT_LIST_FILTER_STATUSES;
  const [group, setGroup] = useState(initial.group);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<TContentListStatus>(
    statuses.includes(initial.status)
      ? initial.status
      : CONTENT_LIST_STATUS.ALL,
  );
  const [sort, setSort] = useState<TPageTreeSort>(PAGE_TREE_SORT.UPDATED);
  const [page, setPage] = useState(1);
  const fromFirstPage =
    <T>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setPage(1);
    };
  const listed = (rows: readonly TPageTreeRow[]) =>
    asListedPages(rows, listPath);
  const groupRows = listed(pageTreeGroupRows(tree, group));
  const isFound = search !== '' || status !== CONTENT_LIST_STATUS.ALL;
  const searched = flattenPages(
    search ? listed([...tree.site, ...tree.added, ...tree.legal]) : groupRows,
  ).filter(
    (row) => !search || matchesPageSearch({ search, locale, titleOf })(row),
  );
  const matches = searched.filter(hasPageStatus(status));

  return {
    group,
    chooseGroup: fromFirstPage((next: TPageTreeGroup) => {
      setPersistentCookie(PAGE_TREE_GROUP_COOKIE, next);
      setGroup(next);
    }),
    search,
    find: fromFirstPage(setSearch),
    status,
    chooseStatus: fromFirstPage(setStatus),
    statuses,
    counts: countPageStatuses(searched, statuses),
    sort,
    chooseSort: fromFirstPage(setSort),
    page,
    setPage,
    isFound,
    found: slicePage(matches, page, PAGE_TREE_PAGE_SIZE),
    foundTotal: matches.length,
    clear: () => {
      setSearch('');
      setStatus(CONTENT_LIST_STATUS.ALL);
      setPage(1);
    },
  };
};

export type TPageTreeBrowser = ReturnType<typeof usePageTreeBrowser>;

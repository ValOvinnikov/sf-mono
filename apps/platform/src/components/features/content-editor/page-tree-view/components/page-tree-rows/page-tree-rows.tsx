'use client';

import { AddedPages } from '@platform/components/features/content-editor/page-tree-view/components/added-pages/added-pages';
import { FixedPages } from '@platform/components/features/content-editor/page-tree-view/components/fixed-pages/fixed-pages';
import { FoundPages } from '@platform/components/features/content-editor/page-tree-view/components/found-pages/found-pages';
import type { usePageTreeBrowser } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-browser/use-page-tree-browser';
import { PageTreeEmpty } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-empty/page-tree-empty';
import { LiveRegionProvider } from '@platform/components/shared/live-region';
import { CONTENT_LIST_STATUS } from '@platform/constants/content-list';
import { PAGE_TREE_GROUP } from '@platform/constants/page-tree';
import type {
  TPageTree,
  TPageTreeViewTarget,
} from '@platform/utils/page-tree/page-tree';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

export type TPageTreeRowsProps = {
  target: TPageTreeViewTarget;
  tree: TPageTree;
  browser: ReturnType<typeof usePageTreeBrowser>;
  translationLanguage: TMaybeUndefined<TLocaleIsoCode>;
};

export const PageTreeRows = ({
  target,
  tree,
  browser: { group, isFound, found, search, status, sort, page },
  translationLanguage,
}: TPageTreeRowsProps) => {
  const t = useTranslations('pageTree');
  const tEditor = useTranslations('contentEditor');
  const tLanguage = useTranslations('languageNames');

  if (isFound) {
    if (hasArrayGotItems(found.rows)) {
      return <FoundPages found={found.rows} target={target} />;
    }

    return (
      <PageTreeEmpty>
        {search
          ? t('noMatches', { search })
          : translationLanguage && status === CONTENT_LIST_STATUS.UNTRANSLATED
            ? tEditor('everythingTranslated', {
                language: tLanguage(translationLanguage),
              })
            : t('noStatusMatches')}
      </PageTreeEmpty>
    );
  }

  switch (group) {
    case PAGE_TREE_GROUP.SITE:
      return <FixedPages rows={tree.site} target={target} />;
    case PAGE_TREE_GROUP.LEGAL:
      return <FixedPages rows={tree.legal} target={target} />;
    default:
      return (
        <LiveRegionProvider>
          <AddedPages
            forest={tree.added}
            target={target}
            shown={{ sort, page }}
          />
        </LiveRegionProvider>
      );
  }
};

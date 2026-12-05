import type { TPagesPanelFind } from '@platform/components/features/content-editor/pages-panel/use-pages-panel';
import { ListSearch } from '@platform/components/shared/list-search';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { pagesPanelFindVariants } from './pages-panel-find-variants';

export type TPagesPanelFindProps = {
  top: TPageTreeRow;
  find: TPagesPanelFind;
};

export const PagesPanelFind = ({
  top,
  find: { query, onQueryChange },
}: TPagesPanelFindProps) => {
  const t = useTranslations('pagesPanel');
  const inputId = useId();
  const title = usePageTreeTitle()(top);

  return (
    <div className={pagesPanelFindVariants()}>
      <ListSearch
        inputId={inputId}
        label={t('findLabel', { title })}
        placeholder={t('findPlaceholder')}
        search={query}
        onSearch={onQueryChange}
        isLabelHidden={true}
        hasSearchIcon={true}
      />
    </div>
  );
};

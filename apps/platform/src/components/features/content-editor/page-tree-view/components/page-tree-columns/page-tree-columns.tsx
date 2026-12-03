import { useTranslations } from 'next-intl';

import { pageTreeColumnsVariants } from './page-tree-columns-variants';

export const PageTreeColumns = () => {
  const t = useTranslations('pageTree');
  const tList = useTranslations('contentList');
  const { frame, root, page } = pageTreeColumnsVariants();

  return (
    <div className={frame()} aria-hidden={true}>
      <div className={root()}>
        <span className={page()}>{t('columnPage')}</span>
        <span>{t('columnAddress')}</span>
        <span>{tList('columnLanguages')}</span>
        <span>{tList('columnStatus')}</span>
      </div>
    </div>
  );
};

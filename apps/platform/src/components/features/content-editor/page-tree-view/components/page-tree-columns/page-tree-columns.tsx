import { useTranslations } from 'next-intl';

import { pageTreeColumnsVariants } from './page-tree-columns-variants';

export type TPageTreeColumnsProps = { hasLanguages: boolean };

export const PageTreeColumns = ({ hasLanguages }: TPageTreeColumnsProps) => {
  const t = useTranslations('pageTree');
  const tList = useTranslations('contentList');
  const { frame, root, page, updated } = pageTreeColumnsVariants();

  return (
    <div className={frame()} aria-hidden={true}>
      <div className={root()}>
        <span className={page()}>{t('columnPage')}</span>
        <span>{t('columnUrl')}</span>
        {hasLanguages && <span>{tList('columnLanguages')}</span>}
        <span>{tList('columnStatus')}</span>
        <span className={updated()}>{tList('columnUpdated')}</span>
      </div>
    </div>
  );
};

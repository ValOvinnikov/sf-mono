import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { useUntitledContentTitle } from '@platform/utils/use-untitled-content-title/use-untitled-content-title';
import { isPermanentContentType } from '@shinefold/config/content-model';
import { useTranslations } from 'next-intl';

export const usePageTreeTitle = () => {
  const t = useTranslations('pageTree');
  const untitled = useUntitledContentTitle();

  return ({ type, title }: Pick<TPageTreeRow, 'type' | 'title'>): string =>
    isPermanentContentType(type)
      ? t(`fixedTitles.${type}`)
      : (title ?? untitled(type));
};

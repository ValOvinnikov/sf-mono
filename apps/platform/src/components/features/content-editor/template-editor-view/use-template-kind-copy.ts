import type { TTemplateKindType } from '@platform/constants/content-section-editors';
import { useTranslations } from 'next-intl';

export const useTemplateKindCopy = (kind: TTemplateKindType) => {
  const t = useTranslations('templateEditor');
  const kindPlural = t(`kinds.${kind}.other`);

  return {
    name: t(`kinds.${kind}.name`),
    kind: t(`kinds.${kind}.one`),
    kindPlural,
    usedBy: (count: number) =>
      t('usedBy', { count, kind: t(`kinds.${kind}.one`), kindPlural }),
  };
};

import type { TTemplateType } from '@shinefold/config/content-model';
import { useTranslations } from 'next-intl';

export const useTemplateKindCopy = (kind: TTemplateType) => {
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

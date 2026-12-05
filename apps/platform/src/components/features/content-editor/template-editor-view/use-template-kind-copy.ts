import type { TTemplateType } from '@shinefold/config/content-model';
import { useTranslations } from 'next-intl';

export const useTemplateKindCopy = (kind: TTemplateType) => {
  const t = useTranslations('templateEditor');

  return {
    kind: t(`kinds.${kind}.one`),
    kindPlural: t(`kinds.${kind}.other`),
  };
};

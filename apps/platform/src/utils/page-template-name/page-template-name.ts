import type { TMaybeUndefined } from '@shinefold/config/types';

type TPageTemplateNameCopy = {
  (key: 'untitled'): string;
  (key: 'named', values: { title: string }): string;
};

export const pageTemplateName = (
  t: TPageTemplateNameCopy,
  pageTitle: TMaybeUndefined<string>,
): string => (pageTitle ? t('named', { title: pageTitle }) : t('untitled'));

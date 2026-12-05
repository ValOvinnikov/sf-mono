import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasArrayGotMultipleItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

export const useProblemFieldName = (
  liveLanguages: readonly TLocaleIsoCode[],
) => {
  const t = useTranslations('contentModel');
  const tPublish = useTranslations('contentEditor.publish');
  const tLanguage = useTranslations('languageNames');
  const isMultilingual = hasArrayGotMultipleItems(liveLanguages);

  return (copyKey: string, language: TMaybeUndefined<TLocaleIsoCode>) => {
    const field = t(contentModelCopy.label(copyKey));

    return isMultilingual && language
      ? tPublish('fieldInLanguage', { field, language: tLanguage(language) })
      : field;
  };
};

'use client';

import { Text } from '@platform/components/shared/text';
import { useContentLanguage } from '@platform/context/content-language-provider';
import { useTranslations } from 'next-intl';

export const PageTreeAllTranslated = () => {
  const tEditor = useTranslations('contentEditor');
  const tLanguage = useTranslations('languageNames');
  const language = useContentLanguage()?.current;

  return (
    language && (
      <Text variant="hint">
        {tEditor('everythingTranslated', { language: tLanguage(language) })}
      </Text>
    )
  );
};

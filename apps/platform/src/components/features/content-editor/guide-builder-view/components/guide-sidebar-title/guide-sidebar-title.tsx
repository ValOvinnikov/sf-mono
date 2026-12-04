'use client';

import { FormField } from '@platform/components/shared/form-field';
import { TextInput } from '@platform/components/shared/text-input';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

export type TGuideSidebarTitleProps = {
  value: string;
  onChange: (value: string) => void;
  language: TMaybeUndefined<TLocaleIsoCode>;
  isReadOnly: boolean;
};

export const GuideSidebarTitle = ({
  value,
  onChange,
  language,
  isReadOnly,
}: TGuideSidebarTitleProps) => {
  const t = useTranslations('guide');
  const tLanguage = useTranslations('languageNames');

  return (
    <FormField
      label={
        language
          ? t('sidebarTitleInLanguage', { language: tLanguage(language) })
          : t('sidebarTitle')
      }
    >
      <TextInput value={value} onChange={onChange} isReadOnly={isReadOnly} />
    </FormField>
  );
};

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { useContentLanguage } from '@platform/context/content-language-provider';
import { untranslatedFieldCounts } from '@platform/utils/untranslated-field-counts/untranslated-field-counts';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';
import { mapValues } from 'remeda';

export const useUntranslatedDescriptions = (): Partial<
  Record<TLocaleIsoCode, string>
> => {
  const t = useTranslations('contentLanguage');
  const { document, context } = useContentDocumentForm();
  const offered = useContentLanguage()?.offered ?? [];
  const counts = untranslatedFieldCounts(document, {
    defaultLanguage: context.defaultLanguage,
    offered,
  });

  return mapValues(counts, (count) => t('fieldsNotTranslated', { count }));
};

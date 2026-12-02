import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { CURRENCY } from '@shinefold/config/constants';
import { useLocale, useTranslations } from 'next-intl';

export const useOptionName = ({
  field,
  copy,
}: Pick<TFieldKindProps, 'field' | 'copy'>) => {
  const locale = useLocale();
  const t = useTranslations('contentDocumentForm');

  if (!('options' in field) || field.options !== CURRENCY) {
    return copy.optionName;
  }

  const names = new Intl.DisplayNames([locale], { type: 'currency' });

  return (code: string) =>
    t('currencyOption', { code, name: names.of(code) ?? code });
};

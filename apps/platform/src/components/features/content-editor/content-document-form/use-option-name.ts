import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { CURRENCY, LOCALE_ISO_CODES } from '@shinefold/config/constants';
import type { TField } from '@shinefold/config/content-model';
import { useLocale, useTranslations } from 'next-intl';

type TOptionName = (value: string) => string;

export const useOptionNamer = () => {
  const locale = useLocale();
  const t = useTranslations('contentDocumentForm');
  const tLanguage = useTranslations('languageNames');

  return (field: TField, copyOptionName: TOptionName): TOptionName => {
    if (!('options' in field)) {
      return copyOptionName;
    }

    if (field.options === LOCALE_ISO_CODES) {
      return (code) => tLanguage(code);
    }

    if (field.options !== CURRENCY) {
      return copyOptionName;
    }

    const names = new Intl.DisplayNames([locale], { type: 'currency' });

    return (code) =>
      t('currencyOption', { code, name: names.of(code) ?? code });
  };
};

export const useOptionName = ({
  field,
  copy,
}: Pick<TFieldKindProps, 'field' | 'copy'>) =>
  useOptionNamer()(field, copy.optionName);

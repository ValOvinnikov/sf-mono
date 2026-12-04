import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form/content-document-form-provider';
import { useOptionNamer } from '@platform/components/features/content-editor/content-document-form/use-option-name';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import { contentTypeFields } from '@platform/utils/content-type-fields/content-type-fields';
import { firstFilledLine } from '@platform/utils/first-filled-line/first-filled-line';
import { isFieldHidden, readObject } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { isDefined } from 'remeda';

export const useCardSummary = (
  fieldNames: readonly string[],
  isCollapsible: boolean,
): TMaybeUndefined<string> => {
  const { document, context, language, site } = useContentDocumentForm();
  const t = useTranslations('contentModel');
  const optionNamer = useOptionNamer();

  if (!isCollapsible) {
    return undefined;
  }

  const typeFields = contentTypeFields(document._type);
  const fields = fieldNames
    .map((name) => typeFields.find((field) => field.name === name))
    .filter(isDefined);

  return firstFilledLine(
    { fields, copyKey: document._type, value: document },
    {
      language,
      isHidden: (field, parent) =>
        isFieldHidden(field, {
          document,
          parent: readObject(parent),
          value: readObject(parent)[field.name],
          context,
        }) ||
        (parent === document &&
          Boolean(site.hiddenFieldNames?.includes(field.name))),
      optionName: (field, copyKey, value) =>
        optionNamer(field, (option) =>
          t(contentModelCopy.option(copyKey, option)),
        )(value),
    },
  );
};

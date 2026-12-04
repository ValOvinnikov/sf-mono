import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form/content-document-form-provider';
import { firstFilledLine } from '@platform/utils/content-card-summary/content-card-summary';
import { findContentType } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';

export const useCardSummary = (
  fieldNames: readonly string[],
): TMaybeUndefined<string> => {
  const { document, language } = useContentDocumentForm();
  const type = findContentType(document._type);
  const typeFields = type && 'fields' in type ? type.fields : [];
  const fields = fieldNames.flatMap((name) =>
    typeFields.filter((field) => field.name === name),
  );

  return firstFilledLine(fields, document, language);
};

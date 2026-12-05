import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { contentProblemMessage } from '@platform/components/features/content-editor/content-document-form/use-content-field-copy';
import { findContentFieldProblem } from '@platform/utils/content-field-problem/content-field-problem';
import { contentFieldCopyKey } from '@platform/utils/content-model-copy/content-model-copy';
import { contentTypeFields } from '@platform/utils/content-type-fields/content-type-fields';
import { LINK_DOCUMENT_TYPE } from '@platform/utils/link-document-type/link-document-type';
import type { TContentPath } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

const problemOwnerType = (
  type: TMaybeUndefined<string>,
  fieldName: string,
): string =>
  type && contentTypeFields(type).some(({ name }) => name === fieldName)
    ? type
    : LINK_DOCUMENT_TYPE;

export const useEntryProblem = () => {
  const tModel = useTranslations('contentModel');
  const { problems } = useContentDocumentForm();

  return (
    path: TContentPath,
    type: TMaybeUndefined<string>,
  ): TMaybeUndefined<string> => {
    const problem = findContentFieldProblem(problems, path, false);
    if (!problem) return undefined;
    const fieldName = problem.path.findLast(isString) ?? '';

    return contentProblemMessage(
      tModel,
      contentFieldCopyKey(problemOwnerType(type, fieldName), fieldName),
      problem,
    );
  };
};

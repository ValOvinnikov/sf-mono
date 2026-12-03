import {
  findContentType,
  type TContentModelContext,
  type TContentProblem,
  validateContentDocument,
} from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { hasArrayGotItems } from '@shinefold/utils/primitives';

export type TExportDocumentProblems = {
  id: string;
  type: string;
  isTypeUnknown: boolean;
  problems: TContentProblem[];
};

export const findExportProblems = (
  documents: readonly TContentDocument[],
  context: TContentModelContext,
): TExportDocumentProblems[] =>
  documents.flatMap((document): TExportDocumentProblems[] => {
    const { _id: id, _type: type } = document;
    if (!findContentType(type)) {
      return [{ id, type, isTypeUnknown: true, problems: [] }];
    }
    const problems = validateContentDocument(document, context);
    return hasArrayGotItems(problems)
      ? [{ id, type, isTypeUnknown: false, problems }]
      : [];
  });

import {
  readObject,
  type TContentModelContext,
  type TContentProblem,
  type TContentValue,
  type TFindContentType,
} from '@shinefold/config/content-model/format';
import { findContentType } from '@shinefold/config/content-model/registry';

import { checkNamedValue } from './check-field';

export const validateContentValue = (
  typeName: string,
  value: unknown,
  context: TContentModelContext,
  findType: TFindContentType = findContentType,
): TContentProblem[] => {
  if (!findType(typeName)) {
    throw new Error(`No content type describes "${typeName}".`);
  }

  const document = readObject(value);

  return checkNamedValue(typeName, value, [], document, {
    document,
    context,
    findType,
  });
};

export const validateContentDocument = (
  document: TContentValue & { _type: string },
  context: TContentModelContext,
  findType: TFindContentType = findContentType,
): TContentProblem[] =>
  validateContentValue(document._type, document, context, findType);

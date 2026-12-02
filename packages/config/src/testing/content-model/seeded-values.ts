import { isPlainObject } from '@shinefold/utils/primitives';
import { values } from 'remeda';

import {
  type TContentValue,
  validateContentValue,
} from '@shinefold/config/content-model';

import {
  mockFixtureDocumentCases,
  type TFixtureDocumentCase,
} from './fixture-documents';

type TSeededValue = { type: string; value: unknown };

type TFixtureDocument = TFixtureDocumentCase['documents'][number];

export const collectNestedObjects = (value: unknown): TContentValue[] => {
  if (Array.isArray(value)) {
    return value.flatMap(collectNestedObjects);
  }

  return isPlainObject(value)
    ? [value, ...values(value).flatMap(collectNestedObjects)]
    : [];
};

export const mockSeededValueCases = (
  select: (document: TFixtureDocument) => readonly TSeededValue[],
) =>
  mockFixtureDocumentCases().map(({ case: name, documents, context }) => {
    const seeded = documents.flatMap(select);

    return {
      case: name,
      seeded,
      problems: seeded.flatMap(({ type, value }) =>
        validateContentValue(type, value, context),
      ),
    };
  });

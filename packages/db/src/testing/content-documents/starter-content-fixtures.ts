import { STARTER_DOCUMENT_ID_PREFIX } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { buildTestContentDocument } from '@shinefold/db/testing/content-documents/fixtures';
import { createMockFaker } from '@shinefold/db/testing/mock-faker';

const starterFaker = createMockFaker(85231);

export const MOCK_STARTER_DOCUMENT_ID = `${STARTER_DOCUMENT_ID_PREFIX}${starterFaker.word.noun()}.a`;
export const MOCK_OTHER_STARTER_DOCUMENT_ID = `${STARTER_DOCUMENT_ID_PREFIX}${starterFaker.word.noun()}.b`;
export const MOCK_STARTER_REFERRER_ID = starterFaker.string.uuid();

export function buildTestStarterDocument(
  id: string = MOCK_STARTER_DOCUMENT_ID,
): TContentDocument {
  return buildTestContentDocument({ _id: id });
}

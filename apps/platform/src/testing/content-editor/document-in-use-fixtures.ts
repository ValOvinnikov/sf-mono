import {
  CONTENT_SECTION,
  SANITY_BUILT_IN_TYPE,
} from '@platform/constants/content-editor';
import { CONTENT_TRASH_REFUSAL } from '@platform/constants/content-trash';
import type { TDocumentInUseRefusal } from '@platform/server/content/content-trash-access';
import type { TDocumentInUsePlace } from '@platform/server/content/document-in-use/document-in-use-places';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { contentFieldCopyKey } from '@platform/utils/content-model-copy/content-model-copy';
import { ACTION_OUTCOME } from '@shinefold/config';
import { PERSON_TYPE } from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentDocument } from '@shinefold/config/types';

const documentInUseFaker = createMockFaker(8527);

export const MOCK_REFERRER_ID = documentInUseFaker.string.uuid();
export const MOCK_REFERRER_NAME = documentInUseFaker.person.fullName();
export const MOCK_BIO_FIELD = 'bio';
const MOCK_BIO_COPY_KEY = contentFieldCopyKey(PERSON_TYPE, MOCK_BIO_FIELD);

export const mockDocumentReference = (
  overrides: Record<string, unknown> = {},
) => ({
  _type: SANITY_BUILT_IN_TYPE.REFERENCE,
  _ref: MOCK_CONTENT_DOCUMENT_ID,
  ...overrides,
});

export const mockDocumentInUsePlace = (
  overrides: Partial<TDocumentInUsePlace> = {},
): TDocumentInUsePlace => ({
  documentId: MOCK_REFERRER_ID,
  type: PERSON_TYPE,
  section: CONTENT_SECTION.PEOPLE,
  title: MOCK_REFERRER_NAME,
  fieldCopyKey: MOCK_BIO_COPY_KEY,
  fieldPath: MOCK_BIO_FIELD,
  ...overrides,
});

export const mockHomePageDocument = (
  overrides: Partial<TContentDocument> = {},
): TContentDocument => ({
  _id: documentInUseFaker.string.uuid(),
  _type: 'page_home',
  ...overrides,
});

export const mockDocumentInUseRefusal = (
  places: TDocumentInUsePlace[] = [mockDocumentInUsePlace()],
): TDocumentInUseRefusal => ({
  outcome: ACTION_OUTCOME.REFUSED,
  reason: CONTENT_TRASH_REFUSAL.IN_USE,
  places,
});

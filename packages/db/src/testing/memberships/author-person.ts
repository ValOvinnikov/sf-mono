import { PERSON_TYPE } from '@shinefold/db/queries/memberships/member-author-person';
import {
  buildTestContentDocument,
  insertTestContentDocument,
} from '@shinefold/db/testing/content-documents/fixtures';
import type { TTestDb } from '@shinefold/db/testing/fixtures';
import { createMockFaker } from '@shinefold/db/testing/mock-faker';

const authorPersonFaker = createMockFaker(86231);

export const MOCK_PERSON_ID = authorPersonFaker.string.uuid();
export const MOCK_OTHER_PERSON_ID = authorPersonFaker.string.uuid();

export async function insertTestPerson(
  db: TTestDb,
  tenantId: string,
  id: string = MOCK_PERSON_ID,
): Promise<void> {
  await insertTestContentDocument(db, tenantId, {
    published: buildTestContentDocument({ _id: id, _type: PERSON_TYPE }),
  });
}

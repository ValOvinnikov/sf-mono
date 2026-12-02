import { faker } from '@faker-js/faker';
import { ERROR_CODE } from '@shinefold/config/constants';
import { getMemberAuthorPersonId } from '@shinefold/db/queries/memberships/get-member-author-person-id';
import * as schema from '@shinefold/db/schema';
import type { TMembership } from '@shinefold/db/schema/memberships';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_DELETED_AT,
} from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import {
  insertTestPerson,
  MOCK_OTHER_PERSON_ID,
  MOCK_PERSON_ID,
} from '@shinefold/db/testing/memberships/author-person';
import { insertTestMember } from '@shinefold/db/testing/memberships/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';
import { errorResult, okResult } from '@shinefold/utils';

import { setMemberAuthorPersonId } from './set-member-author-person-id';

vi.mock('@shinefold/db/client');

faker.seed(86233);

const db = useQueryTestDb();

const tenant = useTestTenant(db);

let member: TMembership;

beforeEach(async () => {
  member = await insertTestMember(db(), tenant().id, faker.internet.email(), {
    authorPersonId: MOCK_OTHER_PERSON_ID,
  });
  await insertTestPerson(db(), tenant().id);
  await insertTestPerson(db(), tenant().id, MOCK_OTHER_PERSON_ID);
});

afterEach(async () => {
  await db().delete(schema.users);
});

describe(setMemberAuthorPersonId, () => {
  it('links the member to a person of the site', async () => {
    await expect(
      setMemberAuthorPersonId(tenant().id, member.userId, MOCK_PERSON_ID),
    ).resolves.toEqual(okResult(MOCK_PERSON_ID));
    await expect(
      getMemberAuthorPersonId(tenant().id, member.userId),
    ).resolves.toBe(MOCK_PERSON_ID);
  });

  it('clears the link', async () => {
    await expect(
      setMemberAuthorPersonId(tenant().id, member.userId, null),
    ).resolves.toEqual(okResult(undefined));
    await expect(
      getMemberAuthorPersonId(tenant().id, member.userId),
    ).resolves.toBeUndefined();
  });

  it('refuses a document that is not a person and keeps the stored link', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      published: buildTestContentDocument(),
    });

    await expect(
      setMemberAuthorPersonId(
        tenant().id,
        member.userId,
        MOCK_CONTENT_DOCUMENT_ID,
      ),
    ).resolves.toEqual(errorResult(ERROR_CODE.DB_NOT_FOUND));
    await expect(
      getMemberAuthorPersonId(tenant().id, member.userId),
    ).resolves.toBe(MOCK_OTHER_PERSON_ID);
  });

  it('refuses a person in the trash', async () => {
    await db()
      .update(schema.contentDocuments)
      .set({ deletedAt: MOCK_DELETED_AT });

    await expect(
      setMemberAuthorPersonId(tenant().id, member.userId, MOCK_PERSON_ID),
    ).resolves.toEqual(errorResult(ERROR_CODE.DB_NOT_FOUND));
  });

  describe('with another site', () => {
    let otherTenantId: string;

    beforeEach(async () => {
      ({ id: otherTenantId } = await insertTestTenant(db()));
    });

    it('refuses a person of that site and keeps the stored link', async () => {
      await insertTestPerson(db(), otherTenantId, MOCK_CONTENT_DOCUMENT_ID);

      await expect(
        setMemberAuthorPersonId(
          tenant().id,
          member.userId,
          MOCK_CONTENT_DOCUMENT_ID,
        ),
      ).resolves.toEqual(errorResult(ERROR_CODE.DB_NOT_FOUND));
      await expect(
        getMemberAuthorPersonId(tenant().id, member.userId),
      ).resolves.toBe(MOCK_OTHER_PERSON_ID);
    });

    it('refuses a user who is not a member of that site', async () => {
      await expect(
        setMemberAuthorPersonId(otherTenantId, member.userId, null),
      ).resolves.toEqual(errorResult(ERROR_CODE.DB_NOT_FOUND));
    });
  });
});

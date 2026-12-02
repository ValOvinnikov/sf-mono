import { faker } from '@faker-js/faker';
import { deleteContentDocumentForever } from '@shinefold/db/queries/content-documents/delete-content-document-forever';
import { moveContentDocumentToTrash } from '@shinefold/db/queries/content-documents/move-content-document-to-trash';
import { restoreContentDocument } from '@shinefold/db/queries/content-documents/restore-content-document';
import * as schema from '@shinefold/db/schema';
import type { TMembership } from '@shinefold/db/schema/memberships';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import {
  insertTestPerson,
  MOCK_OTHER_PERSON_ID,
  MOCK_PERSON_ID,
} from '@shinefold/db/testing/memberships/author-person';
import {
  insertTestMember,
  mockMembership,
} from '@shinefold/db/testing/memberships/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { getMemberAuthorPersonId } from './get-member-author-person-id';

vi.mock('@shinefold/db/client');

faker.seed(86232);

const db = useQueryTestDb();

const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.users);
});

describe(getMemberAuthorPersonId, () => {
  it('reads a member with no link as no linked person', async () => {
    const { userId } = await insertTestMember(
      db(),
      tenant().id,
      faker.internet.email(),
    );

    await expect(
      getMemberAuthorPersonId(tenant().id, userId),
    ).resolves.toBeUndefined();
  });

  describe('a member linked to a person', () => {
    let member: TMembership;

    beforeEach(async () => {
      await insertTestPerson(db(), tenant().id);
      member = await insertTestMember(
        db(),
        tenant().id,
        faker.internet.email(),
        { authorPersonId: MOCK_PERSON_ID },
      );
    });

    it('reads the linked person', async () => {
      await expect(
        getMemberAuthorPersonId(tenant().id, member.userId),
      ).resolves.toBe(MOCK_PERSON_ID);
    });

    it('reads each member of the site as their own person', async () => {
      await insertTestPerson(db(), tenant().id, MOCK_OTHER_PERSON_ID);
      const other = await insertTestMember(
        db(),
        tenant().id,
        faker.internet.email(),
        { authorPersonId: MOCK_OTHER_PERSON_ID },
      );

      await expect(
        getMemberAuthorPersonId(tenant().id, other.userId),
      ).resolves.toBe(MOCK_OTHER_PERSON_ID);
    });

    it('reads no link on another site the user is a member of', async () => {
      const { id: otherTenantId } = await insertTestTenant(db());
      await insertTestPerson(db(), otherTenantId);
      await mockMembership(db(), {
        userId: member.userId,
        tenantId: otherTenantId,
      });

      await expect(
        getMemberAuthorPersonId(otherTenantId, member.userId),
      ).resolves.toBeUndefined();
    });

    describe('with the person in the trash', () => {
      beforeEach(async () => {
        await moveContentDocumentToTrash(
          tenant().id,
          MOCK_PERSON_ID,
          member.userId,
        );
      });

      it('reads no linked person', async () => {
        await expect(
          getMemberAuthorPersonId(tenant().id, member.userId),
        ).resolves.toBeUndefined();
      });

      it('reads the person again once restored', async () => {
        await restoreContentDocument(tenant().id, MOCK_PERSON_ID);

        await expect(
          getMemberAuthorPersonId(tenant().id, member.userId),
        ).resolves.toBe(MOCK_PERSON_ID);
      });

      it('reads no linked person once the person is deleted', async () => {
        await deleteContentDocumentForever(tenant().id, MOCK_PERSON_ID);

        await expect(
          getMemberAuthorPersonId(tenant().id, member.userId),
        ).resolves.toBeUndefined();
      });
    });
  });
});

import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_DELETED_AT,
  MOCK_OTHER_CONTENT_DOCUMENT_ID,
} from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestReferrer } from '@shinefold/db/testing/content-documents/reference-fixtures';
import {
  buildTestStarterDocument,
  MOCK_OTHER_STARTER_DOCUMENT_ID,
  MOCK_STARTER_DOCUMENT_ID,
  MOCK_STARTER_REFERRER_ID,
} from '@shinefold/db/testing/content-documents/starter-content-fixtures';
import {
  insertTestTenant,
  insertTestUser,
} from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { listStarterContent } from './list-starter-content';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.contentDocuments);
  await db().delete(schema.users);
});

describe(listStarterContent, () => {
  it('lists only the tenant’s live starter documents', async () => {
    const starter = buildTestStarterDocument();
    const { id: otherTenantId } = await insertTestTenant(db());
    await insertTestContentDocument(db(), tenant().id, { published: starter });
    await insertTestContentDocument(db(), tenant().id, {
      published: buildTestContentDocument(),
    });
    await insertTestContentDocument(db(), tenant().id, {
      published: buildTestStarterDocument(MOCK_OTHER_STARTER_DOCUMENT_ID),
      deletedAt: MOCK_DELETED_AT,
    });
    await insertTestContentDocument(db(), otherTenantId, {
      published: buildTestStarterDocument(MOCK_OTHER_STARTER_DOCUMENT_ID),
    });

    const { starterDocuments } = await listStarterContent(tenant().id);

    expect(starterDocuments).toEqual([
      {
        id: MOCK_STARTER_DOCUMENT_ID,
        type: starter._type,
        revision: 1,
        draft: undefined,
        published: starter,
        isEdited: false,
      },
    ]);
  });

  it('marks a starter document holding a draft as edited', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      draft: buildTestStarterDocument(),
      published: buildTestStarterDocument(),
    });

    const { starterDocuments } = await listStarterContent(tenant().id);

    expect(starterDocuments.map(({ isEdited }) => isEdited)).toEqual([true]);
  });

  it('marks a starter document a person saved as edited', async () => {
    const { id: userId } = await insertTestUser(db());
    await insertTestContentDocument(db(), tenant().id, {
      published: buildTestStarterDocument(),
      updatedBy: userId,
    });

    const { starterDocuments } = await listStarterContent(tenant().id);

    expect(starterDocuments.map(({ isEdited }) => isEdited)).toEqual([true]);
  });

  it('lists the live documents outside the samples that refer to them', async () => {
    const referrer = buildTestContentDocument({
      _id: MOCK_STARTER_REFERRER_ID,
    });
    await insertTestContentDocument(db(), tenant().id, {
      published: buildTestStarterDocument(),
    });
    await insertTestReferrer(db(), tenant().id, {
      id: MOCK_STARTER_REFERRER_ID,
      draftToIds: [MOCK_STARTER_DOCUMENT_ID],
      overrides: referrer,
    });
    await insertTestReferrer(db(), tenant().id, {
      id: MOCK_OTHER_STARTER_DOCUMENT_ID,
      publishedToIds: [MOCK_STARTER_DOCUMENT_ID],
    });
    await insertTestReferrer(db(), tenant().id, {
      id: MOCK_CONTENT_DOCUMENT_ID,
      publishedToIds: [MOCK_STARTER_DOCUMENT_ID],
      deletedAt: MOCK_DELETED_AT,
    });
    await insertTestReferrer(db(), tenant().id, {
      id: MOCK_OTHER_CONTENT_DOCUMENT_ID,
      publishedToIds: [MOCK_STARTER_REFERRER_ID],
    });

    const { referrers } = await listStarterContent(tenant().id);

    expect(referrers).toEqual([
      {
        id: MOCK_STARTER_REFERRER_ID,
        revision: 1,
        draft: referrer,
        published: undefined,
      },
    ]);
  });

  it('lists no referrers when the site has no starter documents', async () => {
    await insertTestReferrer(db(), tenant().id, {
      id: MOCK_STARTER_REFERRER_ID,
      publishedToIds: [MOCK_STARTER_DOCUMENT_ID],
    });

    expect(await listStarterContent(tenant().id)).toEqual({
      starterDocuments: [],
      referrers: [],
    });
  });
});

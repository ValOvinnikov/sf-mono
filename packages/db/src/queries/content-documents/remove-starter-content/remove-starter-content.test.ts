import type { TContentDocument } from '@shinefold/config/types';
import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import * as schema from '@shinefold/db/schema';
import {
  insertTestContentDocument,
  readTestContentDocuments,
} from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestReferrer,
  MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
  MOCK_REFERENCES_FIELD,
  mockReferringContentDocument,
  selectTestContentReferences,
} from '@shinefold/db/testing/content-documents/reference-fixtures';
import {
  buildTestStarterDocument,
  MOCK_STARTER_DOCUMENT_ID,
  MOCK_STARTER_REFERRER_ID,
} from '@shinefold/db/testing/content-documents/starter-content-fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import {
  readTestTenant,
  useTestTenant,
} from '@shinefold/db/testing/test-tenant';

import { removeStarterContent } from './remove-starter-content';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

const MEMBER_IDS = [
  MOCK_STARTER_DOCUMENT_ID,
  MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
];
const referrer = mockReferringContentDocument(MEMBER_IDS, {
  _id: MOCK_STARTER_REFERRER_ID,
});
const unlinkedReferrer: TContentDocument = {
  ...referrer,
  [MOCK_REFERENCES_FIELD]: mockReferringContentDocument([
    MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
  ])[MOCK_REFERENCES_FIELD],
};
const starter = buildTestStarterDocument();

afterEach(async () => {
  await db().delete(schema.contentDocuments);
});

async function insertSamples(
  tenantId: string,
  copy: TContentCopy,
): Promise<void> {
  const isDraft = copy === CONTENT_COPY.DRAFT;

  await insertTestContentDocument(
    db(),
    tenantId,
    isDraft ? { draft: starter } : { published: starter },
  );
  await insertTestReferrer(db(), tenantId, {
    id: MOCK_STARTER_REFERRER_ID,
    ...(isDraft ? { draftToIds: MEMBER_IDS } : { publishedToIds: MEMBER_IDS }),
    overrides: referrer,
  });
}

async function readRevisions(tenantId: string) {
  const rows = await readTestContentDocuments(db(), tenantId);
  function revisionOf(id: string): number {
    return rows.find((row) => row.id === id)?.revision ?? 0;
  }

  return {
    starter: revisionOf(MOCK_STARTER_DOCUMENT_ID),
    referrer: revisionOf(MOCK_STARTER_REFERRER_ID),
  };
}

async function readContentVersion(tenantId: string): Promise<number> {
  const { contentVersion } = await readTestTenant(db(), tenantId);

  return contentVersion;
}

function remove(
  tenantId: string,
  revisions: Awaited<ReturnType<typeof readRevisions>>,
) {
  return removeStarterContent({
    tenantId,
    unlinks: [
      {
        documentId: MOCK_STARTER_REFERRER_ID,
        revision: revisions.referrer,
        field: MOCK_REFERENCES_FIELD,
        keys: [MOCK_STARTER_DOCUMENT_ID],
      },
    ],
    removals: [
      { documentId: MOCK_STARTER_DOCUMENT_ID, revision: revisions.starter },
    ],
  });
}

describe(removeStarterContent, () => {
  describe('with a published sample its referrer holds in both copies', () => {
    let revisions: Awaited<ReturnType<typeof readRevisions>>;
    let versionBefore: number;

    beforeEach(async () => {
      await insertSamples(tenant().id, CONTENT_COPY.PUBLISHED);
      await db().update(schema.contentDocuments).set({ draft: referrer });
      revisions = await readRevisions(tenant().id);
      versionBefore = await readContentVersion(tenant().id);
    });

    describe('when removed at the revisions read', () => {
      let changed: Awaited<ReturnType<typeof remove>>;

      beforeEach(async () => {
        changed = await remove(tenant().id, revisions);
      });

      it('deletes the sample and the references to it for good', async () => {
        const rows = await readTestContentDocuments(db(), tenant().id);
        const references = await selectTestContentReferences(db());

        expect(rows.map(({ id }) => id)).toEqual([MOCK_STARTER_REFERRER_ID]);
        expect(references.map(({ toId }) => toId)).toEqual([
          MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
        ]);
      });

      it('removes the member from both copies of the referrer', async () => {
        const [row] = await readTestContentDocuments(db(), tenant().id);

        expect(row?.draft).toEqual(unlinkedReferrer);
        expect(row?.published).toEqual(unlinkedReferrer);
        expect(row?.revision).toBe(revisions.referrer + 1);
      });

      it('returns each changed published copy before and after', () => {
        expect(changed).toEqual([
          { before: referrer, after: unlinkedReferrer },
          { before: starter, after: undefined },
        ]);
      });

      it('raises the content version once', async () => {
        expect(await readContentVersion(tenant().id)).toBe(versionBefore + 1);
      });
    });

    it('changes nothing when a revision has moved since the read', async () => {
      const rowsBefore = await readTestContentDocuments(db(), tenant().id);

      const changed = await remove(tenant().id, {
        ...revisions,
        starter: revisions.starter - 1,
      });

      expect(changed).toBeUndefined();
      expect(await readTestContentDocuments(db(), tenant().id)).toEqual(
        rowsBefore,
      );
      expect(await selectTestContentReferences(db())).toHaveLength(
        MEMBER_IDS.length,
      );
      expect(await readContentVersion(tenant().id)).toBe(versionBefore);
    });

    it('leaves another tenant’s documents with the same ids unchanged', async () => {
      const { id: otherTenantId } = await insertTestTenant(db());
      await insertTestContentDocument(db(), otherTenantId, {
        published: starter,
      });
      const otherRowsBefore = await readTestContentDocuments(
        db(),
        otherTenantId,
      );

      await remove(tenant().id, revisions);

      expect(await readTestContentDocuments(db(), otherTenantId)).toEqual(
        otherRowsBefore,
      );
    });
  });

  describe('with a draft-only sample and referrer', () => {
    it('removes them without raising the content version', async () => {
      await insertSamples(tenant().id, CONTENT_COPY.DRAFT);
      const versionBefore = await readContentVersion(tenant().id);

      const changed = await remove(
        tenant().id,
        await readRevisions(tenant().id),
      );
      const rows = await readTestContentDocuments(db(), tenant().id);

      expect(changed).toEqual([]);
      expect(rows.map(({ draft }) => draft)).toEqual([unlinkedReferrer]);
      expect(await readContentVersion(tenant().id)).toBe(versionBefore);
    });
  });
});

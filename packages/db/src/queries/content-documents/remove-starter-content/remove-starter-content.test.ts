import type { TContentDocument } from '@shinefold/config/types';
import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import * as schema from '@shinefold/db/schema';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  insertTestContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_DELETED_AT,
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
import { readTestContentVersion } from '@shinefold/db/testing/test-tenant';

import { removeStarterContent } from './remove-starter-content';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentDocumentTestDb();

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
const MOCK_OTHER_REFERENCES_FIELD = `${MOCK_REFERENCES_FIELD}_other`;

function referencesIn(copy: TContentCopy, toIds: string[]) {
  return copy === CONTENT_COPY.DRAFT
    ? { draftToIds: toIds }
    : { publishedToIds: toIds };
}

async function insertSamples(
  tenantId: string,
  copy: TContentCopy,
): Promise<void> {
  await insertTestContentDocument(
    db(),
    tenantId,
    copy === CONTENT_COPY.DRAFT ? { draft: starter } : { published: starter },
  );
  await insertTestReferrer(db(), tenantId, {
    id: MOCK_STARTER_REFERRER_ID,
    ...referencesIn(copy, MEMBER_IDS),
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
    let rowsBefore: Awaited<ReturnType<typeof readTestContentDocuments>>;

    beforeEach(async () => {
      await insertSamples(tenant().id, CONTENT_COPY.PUBLISHED);
      await db().update(schema.contentDocuments).set({ draft: referrer });
      revisions = await readRevisions(tenant().id);
      versionBefore = await readTestContentVersion(db(), tenant().id);
      rowsBefore = await readTestContentDocuments(db(), tenant().id);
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
        expect(await readTestContentVersion(db(), tenant().id)).toBe(
          versionBefore + 1,
        );
      });
    });

    it('changes nothing when a revision has moved since the read', async () => {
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
      expect(await readTestContentVersion(db(), tenant().id)).toBe(
        versionBefore,
      );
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

    it.each([CONTENT_COPY.DRAFT, CONTENT_COPY.PUBLISHED])(
      'changes nothing when another document has started to reference the sample in its %s copy',
      async (copy) => {
        await insertTestReferrer(db(), tenant().id, {
          id: MOCK_CONTENT_DOCUMENT_ID,
          ...referencesIn(copy, [MOCK_STARTER_DOCUMENT_ID]),
        });
        const rowsWithReferrer = await readTestContentDocuments(
          db(),
          tenant().id,
        );

        const changed = await remove(tenant().id, revisions);

        expect(changed).toBeUndefined();
        expect(await readTestContentDocuments(db(), tenant().id)).toEqual(
          rowsWithReferrer,
        );
        expect(await selectTestContentReferences(db())).toHaveLength(
          MEMBER_IDS.length + 1,
        );
        expect(await readTestContentVersion(db(), tenant().id)).toBe(
          versionBefore,
        );
      },
    );

    it('refuses a document listed both to unlink and to remove', async () => {
      const changed = await removeStarterContent({
        tenantId: tenant().id,
        unlinks: [
          {
            documentId: MOCK_STARTER_DOCUMENT_ID,
            revision: revisions.starter,
            field: MOCK_REFERENCES_FIELD,
            keys: [MOCK_STARTER_DOCUMENT_ID],
          },
        ],
        removals: [
          { documentId: MOCK_STARTER_DOCUMENT_ID, revision: revisions.starter },
        ],
      });

      expect(changed).toBeUndefined();
      expect(await readTestContentDocuments(db(), tenant().id)).toEqual(
        rowsBefore,
      );
    });

    it('keeps the references a trashed document holds to the sample', async () => {
      await insertTestReferrer(db(), tenant().id, {
        id: MOCK_CONTENT_DOCUMENT_ID,
        publishedToIds: [MOCK_STARTER_DOCUMENT_ID],
        deletedAt: MOCK_DELETED_AT,
      });

      await remove(tenant().id, revisions);

      expect(await selectTestContentReferences(db())).toEqual([
        {
          toId: MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
          copy: CONTENT_COPY.PUBLISHED,
        },
        { toId: MOCK_STARTER_DOCUMENT_ID, copy: CONTENT_COPY.PUBLISHED },
      ]);
    });
  });

  describe('with a referrer holding the sample in two fields', () => {
    const twoFieldReferrer: TContentDocument = {
      ...referrer,
      [MOCK_OTHER_REFERENCES_FIELD]: referrer[MOCK_REFERENCES_FIELD],
    };
    let changed: Awaited<ReturnType<typeof removeStarterContent>>;

    beforeEach(async () => {
      await insertTestContentDocument(db(), tenant().id, {
        published: starter,
      });
      await insertTestReferrer(db(), tenant().id, {
        id: MOCK_STARTER_REFERRER_ID,
        publishedToIds: MEMBER_IDS,
        overrides: twoFieldReferrer,
      });
      const revisions = await readRevisions(tenant().id);
      const unlink = {
        documentId: MOCK_STARTER_REFERRER_ID,
        revision: revisions.referrer,
        keys: [MOCK_STARTER_DOCUMENT_ID],
      };

      changed = await removeStarterContent({
        tenantId: tenant().id,
        unlinks: [
          { ...unlink, field: MOCK_REFERENCES_FIELD },
          { ...unlink, field: MOCK_OTHER_REFERENCES_FIELD },
        ],
        removals: [
          { documentId: MOCK_STARTER_DOCUMENT_ID, revision: revisions.starter },
        ],
      });
    });

    it('removes the member from every listed field', async () => {
      const [row] = await readTestContentDocuments(db(), tenant().id);

      expect(row?.published).toEqual({
        ...unlinkedReferrer,
        [MOCK_OTHER_REFERENCES_FIELD]: unlinkedReferrer[MOCK_REFERENCES_FIELD],
      });
    });

    it('reports the referrer once', () => {
      expect(changed?.map(({ before }) => before._id)).toEqual([
        MOCK_STARTER_REFERRER_ID,
        MOCK_STARTER_DOCUMENT_ID,
      ]);
    });
  });

  describe('with a draft-only sample and referrer', () => {
    it('removes them without raising the content version', async () => {
      await insertSamples(tenant().id, CONTENT_COPY.DRAFT);
      const versionBefore = await readTestContentVersion(db(), tenant().id);

      const changed = await remove(
        tenant().id,
        await readRevisions(tenant().id),
      );
      const rows = await readTestContentDocuments(db(), tenant().id);

      expect(changed).toEqual([]);
      expect(rows.map(({ draft }) => draft)).toEqual([unlinkedReferrer]);
      expect(await readTestContentVersion(db(), tenant().id)).toBe(
        versionBefore,
      );
    });
  });
});

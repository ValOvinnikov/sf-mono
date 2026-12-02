import { faker } from '@faker-js/faker';
import type { TStoreRows } from '@shinefold/service';
import { mockStoreDocumentRow } from '@shinefold/service/testing/store/fixtures';
import { MOCK_ERROR } from '@web/testing/shared/error/fixtures';

import { createDocumentSetCache } from './document-set-cache';

faker.seed(8357);

const MOCK_TENANT_ID = faker.string.uuid();
const MOCK_OTHER_TENANT_ID = faker.string.uuid();
const MOCK_THIRD_TENANT_ID = faker.string.uuid();
const MOCK_CONTENT_VERSION = faker.number.int({ min: 1, max: 100 });
const MOCK_NEWER_CONTENT_VERSION = MOCK_CONTENT_VERSION + 1;

const mockRows = (): TStoreRows => ({
  documents: [],
  assets: [],
});

const MOCK_ROWS_BYTES = Buffer.byteLength(JSON.stringify(mockRows()));

const mockLoadRows = () => vi.fn(() => Promise.resolve(mockRows()));

describe(createDocumentSetCache, () => {
  let readDocumentSet: ReturnType<typeof createDocumentSetCache>;
  let loadRows: ReturnType<typeof mockLoadRows>;

  beforeEach(() => {
    readDocumentSet = createDocumentSetCache(MOCK_ROWS_BYTES);
    loadRows = mockLoadRows();
  });

  it('shares one load between concurrent reads of a version', async () => {
    const [first, second] = await Promise.all([
      readDocumentSet(MOCK_TENANT_ID, MOCK_CONTENT_VERSION, loadRows),
      readDocumentSet(MOCK_TENANT_ID, MOCK_CONTENT_VERSION, loadRows),
    ]);

    expect(loadRows).toHaveBeenCalledOnce();
    expect(second).toBe(first);
  });

  describe('with a set loaded', () => {
    beforeEach(async () => {
      await readDocumentSet(MOCK_TENANT_ID, MOCK_CONTENT_VERSION, loadRows);
    });

    it('keeps it while its content version is unchanged', async () => {
      await readDocumentSet(MOCK_TENANT_ID, MOCK_CONTENT_VERSION, loadRows);

      expect(loadRows).toHaveBeenCalledOnce();
    });

    it('loads the set again once the content version rises', async () => {
      await readDocumentSet(
        MOCK_TENANT_ID,
        MOCK_NEWER_CONTENT_VERSION,
        loadRows,
      );
      await readDocumentSet(
        MOCK_TENANT_ID,
        MOCK_NEWER_CONTENT_VERSION,
        loadRows,
      );

      expect(loadRows).toHaveBeenCalledTimes(2);
    });
  });

  it('keeps the newer set when an older version is read', async () => {
    await readDocumentSet(MOCK_TENANT_ID, MOCK_NEWER_CONTENT_VERSION, loadRows);
    await readDocumentSet(MOCK_TENANT_ID, MOCK_CONTENT_VERSION, loadRows);
    await readDocumentSet(MOCK_TENANT_ID, MOCK_NEWER_CONTENT_VERSION, loadRows);

    expect(loadRows).toHaveBeenCalledTimes(2);
  });

  it('drops the least recently used set once the bound is exceeded', async () => {
    const readTwoSets = createDocumentSetCache(2 * MOCK_ROWS_BYTES);

    await readTwoSets(MOCK_TENANT_ID, MOCK_CONTENT_VERSION, loadRows);
    await readTwoSets(MOCK_OTHER_TENANT_ID, MOCK_CONTENT_VERSION, loadRows);
    await readTwoSets(MOCK_TENANT_ID, MOCK_CONTENT_VERSION, loadRows);
    await readTwoSets(MOCK_THIRD_TENANT_ID, MOCK_CONTENT_VERSION, loadRows);
    loadRows.mockClear();
    await readTwoSets(MOCK_TENANT_ID, MOCK_CONTENT_VERSION, loadRows);
    await readTwoSets(MOCK_OTHER_TENANT_ID, MOCK_CONTENT_VERSION, loadRows);

    expect(loadRows).toHaveBeenCalledOnce();
  });

  it('holds no set larger than the bound', async () => {
    const readUnderBound = createDocumentSetCache(MOCK_ROWS_BYTES - 1);

    await readUnderBound(MOCK_TENANT_ID, MOCK_CONTENT_VERSION, loadRows);
    await readUnderBound(MOCK_TENANT_ID, MOCK_CONTENT_VERSION, loadRows);

    expect(loadRows).toHaveBeenCalledTimes(2);
  });

  it("keeps other tenants' sets when one set exceeds the bound", async () => {
    const oversizedRows = vi.fn(() =>
      Promise.resolve({ ...mockRows(), documents: [mockStoreDocumentRow()] }),
    );

    await readDocumentSet(MOCK_TENANT_ID, MOCK_CONTENT_VERSION, loadRows);
    await readDocumentSet(
      MOCK_OTHER_TENANT_ID,
      MOCK_CONTENT_VERSION,
      oversizedRows,
    );
    await readDocumentSet(MOCK_TENANT_ID, MOCK_CONTENT_VERSION, loadRows);

    expect(loadRows).toHaveBeenCalledOnce();
  });

  it('loads again after a failed load', async () => {
    loadRows.mockRejectedValueOnce(MOCK_ERROR);

    await expect(
      readDocumentSet(MOCK_TENANT_ID, MOCK_CONTENT_VERSION, loadRows),
    ).rejects.toBe(MOCK_ERROR);
    await readDocumentSet(MOCK_TENANT_ID, MOCK_CONTENT_VERSION, loadRows);

    expect(loadRows).toHaveBeenCalledTimes(2);
  });
});

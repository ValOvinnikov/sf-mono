import { buildQaFixtureDocuments } from '@shinefold/config';
import { QA_FIXTURE, QA_SEED_DATASET } from '@shinefold/config/constants';
import { MOCK_PLACEHOLDER_IMAGES } from '@shinefold/config/testing/placeholder-images';
import { MOCK_SEEDED_AT } from '@shinefold/studio/testing/validate-seeded-document';
import { toDraftId } from '@shinefold/utils/sanity-document-id';

import { seedQaTenant } from './seed-qa-tenant';

const MOCK_PRODUCTION_DATASET = 'production';
const MOCK_ASSET_ID = MOCK_PLACEHOLDER_IMAGES.LOGO;

const createMockClient = (dataset: string) => {
  const transaction = {
    createOrReplace: vi.fn(),
    delete: vi.fn(),
    commit: vi.fn().mockResolvedValue({}),
  };
  transaction.createOrReplace.mockReturnValue(transaction);
  transaction.delete.mockReturnValue(transaction);
  const client = {
    config: () => ({ dataset }),
    assets: { upload: vi.fn().mockResolvedValue({ _id: MOCK_ASSET_ID }) },
    transaction: () => transaction,
  };

  return { client, transaction };
};

const seed = (client: ReturnType<typeof createMockClient>['client']) =>
  seedQaTenant({
    client: client as unknown as Parameters<typeof seedQaTenant>[0]['client'],
    fixture: QA_FIXTURE.GROWTH_EN,
    publishedAt: MOCK_SEEDED_AT,
  });

describe(seedQaTenant, () => {
  describe('on the dev tenants’ dataset', () => {
    let mock: ReturnType<typeof createMockClient>;

    beforeEach(async () => {
      mock = createMockClient(QA_SEED_DATASET);
      await seed(mock.client);
    });

    it('replaces every fixture document by its fixed id in one commit', () => {
      const expectedIds = buildQaFixtureDocuments({
        fixture: QA_FIXTURE.GROWTH_EN,
        publishedAt: MOCK_SEEDED_AT,
        placeholderImages: MOCK_PLACEHOLDER_IMAGES,
      }).map(({ _id }) => _id);

      expect(
        mock.transaction.createOrReplace.mock.calls.map(
          ([document]) => document._id,
        ),
      ).toEqual(expectedIds);
      expect(mock.transaction.commit).toHaveBeenCalledOnce();
    });

    it('drops each fixture document’s draft in the same commit', () => {
      expect(mock.transaction.delete.mock.calls.map(([id]) => id)).toEqual(
        mock.transaction.createOrReplace.mock.calls.map(([document]) =>
          toDraftId(document._id),
        ),
      );
    });
  });

  it('refuses a dataset other than the dev tenants’ one before writing anything', async () => {
    const { client, transaction } = createMockClient(MOCK_PRODUCTION_DATASET);

    await expect(seed(client)).rejects.toThrow(/Refusing to seed dataset/);
    expect(client.assets.upload).not.toHaveBeenCalled();
    expect(transaction.commit).not.toHaveBeenCalled();
  });
});

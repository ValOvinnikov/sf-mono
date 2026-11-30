import { buildQaFixtureDocuments } from '@shinefold/config';
import { QA_FIXTURE, QA_SEED_DATASET } from '@shinefold/config/constants';
import { MOCK_PLACEHOLDER_IMAGES } from '@shinefold/config/testing/placeholder-images';

import { seedQaTenant } from './seed-qa-tenant';

const MOCK_PUBLISHED_AT = '2026-01-01T00:00:00Z';
const MOCK_PRODUCTION_DATASET = 'production';
const MOCK_ASSET_ID = MOCK_PLACEHOLDER_IMAGES.LOGO;

const createMockClient = (dataset: string) => {
  const transaction = {
    createOrReplace: vi.fn(),
    commit: vi.fn().mockResolvedValue({}),
  };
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
    publishedAt: MOCK_PUBLISHED_AT,
  });

describe(seedQaTenant, () => {
  it('replaces every fixture document by its fixed id in one commit', async () => {
    const { client, transaction } = createMockClient(QA_SEED_DATASET);
    const expectedIds = buildQaFixtureDocuments({
      fixture: QA_FIXTURE.GROWTH_EN,
      publishedAt: MOCK_PUBLISHED_AT,
      placeholderImages: MOCK_PLACEHOLDER_IMAGES,
    }).map(({ _id }) => _id);

    await seed(client);

    expect(
      transaction.createOrReplace.mock.calls.map(([document]) => document._id),
    ).toEqual(expectedIds);
    expect(transaction.commit).toHaveBeenCalledOnce();
  });

  it('refuses a dataset other than the dev tenants’ one before writing anything', async () => {
    const { client, transaction } = createMockClient(MOCK_PRODUCTION_DATASET);

    await expect(seed(client)).rejects.toThrow(/Refusing to seed dataset/);
    expect(client.assets.upload).not.toHaveBeenCalled();
    expect(transaction.commit).not.toHaveBeenCalled();
  });
});

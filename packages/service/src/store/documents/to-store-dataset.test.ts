import { faker } from '@faker-js/faker';
import {
  mockStoreAssetRow,
  mockStoreDocumentRow,
} from '@shinefold/service/testing/store/fixtures';

import { toStoreDataset } from './to-store-dataset';

faker.seed(8355);

describe(toStoreDataset, () => {
  it('holds the published documents and one image asset per asset row', () => {
    const live = mockStoreDocumentRow();
    const asset = mockStoreAssetRow();

    const dataset = toStoreDataset(
      {
        documents: [live, mockStoreDocumentRow({ published: null })],
        assets: [asset],
      },
      false,
    );

    expect(dataset.map(({ _id }) => _id)).toEqual([
      live.published?._id,
      asset.id,
    ]);
  });
});

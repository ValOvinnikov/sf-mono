import type { SanityClient } from '@sanity/client';
import {
  buildQaFixtureDocuments,
  type TQaDocumentUnion,
  uploadStarterPlaceholderImages,
} from '@shinefold/config';
import { QA_SEED_DATASET, type TQaFixture } from '@shinefold/config/constants';
import { toDraftId } from '@shinefold/utils/sanity-document-id';

type TQaSeedClient = Pick<SanityClient, 'assets' | 'config' | 'transaction'>;

export const assertQaSeedDataset = (dataset: string): void => {
  if (dataset !== QA_SEED_DATASET) {
    throw new Error(
      `Refusing to seed dataset "${dataset}": the QA seed only writes to "${QA_SEED_DATASET}".`,
    );
  }
};

// Replaces each fixture document by its fixed id and drops its draft, so a re-run restores the fixture instead of duplicating it.
export const seedQaTenant = async ({
  client,
  fixture,
  publishedAt,
}: {
  client: TQaSeedClient;
  fixture: TQaFixture;
  publishedAt: string;
}): Promise<number> => {
  const { dataset } = client.config();
  assertQaSeedDataset(dataset ?? '');

  const documents = buildQaFixtureDocuments({
    fixture,
    publishedAt,
    placeholderImages: await uploadStarterPlaceholderImages(client),
  });
  const transaction = client.transaction();
  for (const document of documents) {
    transaction
      .createOrReplace<TQaDocumentUnion>(document)
      .delete(toDraftId(document._id));
  }
  await transaction.commit();

  return documents.length;
};

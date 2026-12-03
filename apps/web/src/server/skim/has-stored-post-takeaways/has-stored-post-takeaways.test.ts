import { faker } from '@faker-js/faker';
import type { TContentDocument, TMaybeUndefined } from '@shinefold/config';
import { POST_TAKEAWAYS_FIELD } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';
import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import {
  buildTestPost,
  buildTestPostTakeaways,
} from '@shinefold/db/testing/content-documents/post-fixtures';
import { MOCK_TENANT_ID } from '@web/testing/shared/tenant/fixtures';

import { hasStoredPostTakeaways } from './has-stored-post-takeaways';

vi.mock('@shinefold/db', () => ({
  queries: { contentDocuments: { getContentDocument: vi.fn() } },
}));

faker.seed(8495);

const MOCK_POST_ID = faker.string.uuid();
const MOCK_SUMMARISED_POST = buildTestPost({
  [POST_TAKEAWAYS_FIELD]: buildTestPostTakeaways(),
});
const MOCK_BLANK_SUMMARY_POST = buildTestPost({
  [POST_TAKEAWAYS_FIELD]: { ...buildTestPostTakeaways(), summary: [] },
});
const MOCK_UNSUMMARISED_POST = buildTestPost();

const storeCopies = (
  byCopy: Partial<Record<TContentCopy, TContentDocument>>,
) => {
  vi.mocked(queries.contentDocuments.getContentDocument).mockImplementation(
    async (_tenantId, _id, copy) => {
      const document: TMaybeUndefined<TContentDocument> = byCopy[copy];
      return (
        document && {
          document,
          revision: 1,
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      );
    },
  );
};

describe(hasStoredPostTakeaways, () => {
  it("reads the tenant's draft and published copies of the post", async () => {
    storeCopies({});

    await hasStoredPostTakeaways(MOCK_TENANT_ID, MOCK_POST_ID);

    expect(queries.contentDocuments.getContentDocument).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      MOCK_POST_ID,
      CONTENT_COPY.DRAFT,
    );
    expect(queries.contentDocuments.getContentDocument).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      MOCK_POST_ID,
      CONTENT_COPY.PUBLISHED,
    );
  });

  it.each([
    ['the draft', { [CONTENT_COPY.DRAFT]: MOCK_SUMMARISED_POST }],
    ['the published copy', { [CONTENT_COPY.PUBLISHED]: MOCK_SUMMARISED_POST }],
  ])('finds a summary with text in %s', async (_copy, byCopy) => {
    storeCopies(byCopy);

    await expect(
      hasStoredPostTakeaways(MOCK_TENANT_ID, MOCK_POST_ID),
    ).resolves.toBe(true);
  });

  it.each([
    ['no stored post', {}],
    [
      'a post without a summary',
      {
        [CONTENT_COPY.DRAFT]: MOCK_UNSUMMARISED_POST,
        [CONTENT_COPY.PUBLISHED]: MOCK_UNSUMMARISED_POST,
      },
    ],
    [
      'a summary without text',
      { [CONTENT_COPY.DRAFT]: MOCK_BLANK_SUMMARY_POST },
    ],
  ])('finds nothing for %s', async (_case, byCopy) => {
    storeCopies(byCopy);

    await expect(
      hasStoredPostTakeaways(MOCK_TENANT_ID, MOCK_POST_ID),
    ).resolves.toBe(false);
  });
});

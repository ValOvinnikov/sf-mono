import { mockLandingPlacement } from '@platform/testing/content-editor/landing-redirect-fixtures';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { okResult } from '@shinefold/utils';

export const arrangePublishWrite = (
  publishedCopyOf: (id: string) => TContentDocument,
) => {
  vi.mocked(queries.contentRules.readLandingPlacement).mockResolvedValue(
    mockLandingPlacement(),
  );
  vi.mocked(
    queries.contentDocuments.publishContentDocuments,
  ).mockImplementation(async (_tenantId, listed) =>
    okResult({
      documents: listed.map(({ id, revision }) => ({
        id,
        revision: revision + 1,
        before: undefined,
        after: publishedCopyOf(id),
      })),
      redirects: [],
    }),
  );
};

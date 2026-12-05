import { mockLandingPlacement } from '@platform/testing/content-editor/landing-redirect-fixtures';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import type { TWrittenRedirect } from '@shinefold/db/queries/content-documents';
import type { TLandingPlacement } from '@shinefold/db/queries/content-rules';
import { okResult } from '@shinefold/utils';

type TPublishWriteArrangement = {
  placement?: TLandingPlacement;
  writtenRedirects?: TWrittenRedirect[];
};

export const arrangePublishWrite = (
  publishedCopyOf: (id: string) => TContentDocument,
  {
    placement = mockLandingPlacement(),
    writtenRedirects = [],
  }: TPublishWriteArrangement = {},
) => {
  vi.mocked(queries.contentRules.readLandingPlacement).mockResolvedValue(
    placement,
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
      redirects: writtenRedirects,
    }),
  );
};

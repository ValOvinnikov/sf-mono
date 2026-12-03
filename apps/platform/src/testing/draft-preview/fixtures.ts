import { PREVIEW_TOKEN_QUERY_PARAM } from '@platform/constants/draft-preview';
import type { TDraftPreview } from '@platform/server/draft-preview/resolve-draft-preview';
import { MOCK_TENANT_URL } from '@platform/testing/tenants/fixtures';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

const draftPreviewFaker = createMockFaker(8484);

export type TReadyDraftPreview = Extract<TDraftPreview, { isReady: true }>;

export const mockReadyDraftPreview = (
  path = `/${draftPreviewFaker.lorem.slug()}`,
): TReadyDraftPreview => {
  const publishedUrl = `${MOCK_TENANT_URL}${path}`;
  const query = new URLSearchParams({
    [PREVIEW_TOKEN_QUERY_PARAM]: draftPreviewFaker.string.alphanumeric(40),
  });

  return {
    isReady: true,
    frameUrl: `${publishedUrl}?${query}`,
    publishedUrl,
    siteUrl: MOCK_TENANT_URL,
    path,
  };
};

export const MOCK_STAGE_SIZE = { width: 564, height: 300 };

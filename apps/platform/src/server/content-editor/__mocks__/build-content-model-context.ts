import { MOCK_CONTENT_MODEL_CONTEXT } from '@platform/testing/content-editor/fixtures';

export const buildContentModelContext = vi.fn(
  async () => MOCK_CONTENT_MODEL_CONTEXT,
);

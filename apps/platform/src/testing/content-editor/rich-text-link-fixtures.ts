import type { TRichTextLink } from '@platform/server/content/rich-text-link-result';
import { MOCK_LINK_TITLE } from '@platform/testing/content-editor/fixtures';
import { LINK_TYPE } from '@shinefold/config/constants';

export const mockRichTextLink = (
  id: string,
  overrides: Partial<TRichTextLink> = {},
): TRichTextLink => ({
  id,
  title: MOCK_LINK_TITLE,
  linkType: LINK_TYPE.INTERNAL,
  page: undefined,
  url: undefined,
  openInNewTab: false,
  isPublished: true,
  isPageDeleted: false,
  ...overrides,
});

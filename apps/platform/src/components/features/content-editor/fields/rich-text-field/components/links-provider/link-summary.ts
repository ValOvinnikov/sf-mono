import type { TRichTextLink } from '@platform/server/content/rich-text-link-result';
import { LINK_TYPE } from '@shinefold/config/constants';

export const linkSummary = (
  linkId: string,
  fields: Partial<TRichTextLink>,
): TRichTextLink => ({
  id: linkId,
  title: undefined,
  linkType: LINK_TYPE.INTERNAL,
  page: undefined,
  url: undefined,
  openInNewTab: false,
  isPublished: true,
  isPageDeleted: false,
  ...fields,
});

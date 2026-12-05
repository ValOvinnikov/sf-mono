import type { TDraftRead } from '@shinefold/service/shared/transformers/draft/require-unless-draft';

export const MOCK_PUBLISHED_READ: TDraftRead = {
  isDraft: false,
  documentType: 'page_landing',
};

export const MOCK_DRAFT_READ: TDraftRead = {
  ...MOCK_PUBLISHED_READ,
  isDraft: true,
};

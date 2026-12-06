import {
  AI_ASSIST_FIELD,
  LOCALE_ISO_CODES,
  type TAiAssistField,
} from '@shinefold/config/constants';
import type { TSuggestionSource } from '@web/server/ai-suggestion/read-suggestion-source/read-suggestion-source';
import type { TSuggestionTerm } from '@web/server/ai-suggestion/read-suggestion-source/suggestion-term';
import type { TSuggestionRequest } from '@web/server/ai-suggestion/suggestion-request/suggestion-request';
import { createMockFaker } from '@web/testing/mock-faker';
import { MOCK_TENANT_ID } from '@web/testing/shared/tenant/fixtures';

const mockFaker = createMockFaker(89051);

export const MOCK_SUGGESTION_API_KEY = mockFaker.string.alphanumeric(32);

export const MOCK_SUGGESTION_TEXT_FIELDS: TAiAssistField[] = [
  AI_ASSIST_FIELD.META_TITLE,
  AI_ASSIST_FIELD.META_DESCRIPTION,
  AI_ASSIST_FIELD.SOCIAL_TITLE,
];

export const mockSuggestionRequest = (
  overrides: Partial<TSuggestionRequest> = {},
): TSuggestionRequest => ({
  tenantId: MOCK_TENANT_ID,
  postId: mockFaker.string.uuid(),
  language: LOCALE_ISO_CODES.NL,
  fields: MOCK_SUGGESTION_TEXT_FIELDS,
  ...overrides,
});

export const mockAssetSuggestionRequest = (
  overrides: Partial<TSuggestionRequest> = {},
): TSuggestionRequest =>
  mockSuggestionRequest({
    postId: undefined,
    assetId: mockFaker.string.uuid(),
    fields: [AI_ASSIST_FIELD.IMAGE_ALT],
    ...overrides,
  });

export const mockSuggestionTerm = (): TSuggestionTerm => ({
  id: mockFaker.string.uuid(),
  title: mockFaker.lorem.word(),
});

export const mockSuggestionSource = (
  overrides: Partial<TSuggestionSource> = {},
): TSuggestionSource => ({
  title: mockFaker.lorem.sentence(),
  bodyText: mockFaker.lorem.paragraphs(3),
  topics: [mockSuggestionTerm(), mockSuggestionTerm()],
  tags: [mockSuggestionTerm(), mockSuggestionTerm(), mockSuggestionTerm()],
  image: undefined,
  ...overrides,
});

export const mockSuggestionImage = (): NonNullable<
  TSuggestionSource['image']
> => ({
  url: mockFaker.image.url(),
  surroundingText: mockFaker.lorem.paragraph(),
});

export const mockShortText = (): string => mockFaker.lorem.words(3);

export const mockTextLongerThan = (length: number): string =>
  mockFaker.string.alpha(length + 1);

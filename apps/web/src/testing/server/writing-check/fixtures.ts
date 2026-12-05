import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import type {
  TWritingParagraph,
  TWritingSource,
} from '@web/server/writing-check/read-writing-paragraphs/read-writing-paragraphs';
import type { TWritingFix } from '@web/server/writing-check/write-writing-fixes/write-writing-fixes';
import type { TWritingCheckRequest } from '@web/server/writing-check/writing-check-request/writing-check-request';
import { createMockFaker } from '@web/testing/mock-faker';
import { MOCK_TENANT_ID } from '@web/testing/shared/tenant/fixtures';

const mockFaker = createMockFaker(8936);

export const mockWritingCheckRequest = (
  overrides: Partial<TWritingCheckRequest> = {},
): TWritingCheckRequest => ({
  tenantId: MOCK_TENANT_ID,
  postId: mockFaker.string.uuid(),
  editorLanguage: LOCALE_ISO_CODES.EN,
  ...overrides,
});

export const mockWritingParagraph = (
  overrides: Partial<TWritingParagraph> = {},
): TWritingParagraph => ({
  key: mockFaker.string.alphanumeric(12),
  text: mockFaker.lorem.paragraph(),
  ...overrides,
});

export const mockWritingSource = (
  overrides: Partial<TWritingSource> = {},
): TWritingSource => ({
  postLanguage: LOCALE_ISO_CODES.NL,
  paragraphs: [mockWritingParagraph(), mockWritingParagraph()],
  ...overrides,
});

export const mockWritingFix = (
  overrides: Partial<TWritingFix> = {},
): TWritingFix => ({
  key: mockFaker.string.alphanumeric(12),
  phrase: mockFaker.lorem.words(2),
  replacement: mockFaker.lorem.words(2),
  reason: mockFaker.lorem.sentence(),
  ...overrides,
});

export const mockWordsText = (count: number): string =>
  mockFaker.lorem.words(count);

export const MOCK_WRITING_PHRASE = mockFaker.lorem.words(2);

export const mockParagraphWithPhrase = (): TWritingParagraph =>
  mockWritingParagraph({
    text: `${mockFaker.lorem.word()} ${MOCK_WRITING_PHRASE} ${mockFaker.lorem.word()}.`,
  });

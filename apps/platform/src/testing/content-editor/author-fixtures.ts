import type { TAuthorPrompt } from '@platform/server/content/load-author-prompt';
import { MOCK_PERSON_NAME } from '@platform/testing/content-editor/fixtures';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

const authorFaker = createMockFaker(8624);

export const MOCK_AUTHOR_PERSON_ID = authorFaker.string.uuid();
export const MOCK_PERSON_ROLE = authorFaker.person.jobTitle();
export const MOCK_ACCOUNT_NAME = authorFaker.person.fullName();

export const mockAuthorPrompt = (
  overrides: Partial<TAuthorPrompt> = {},
): TAuthorPrompt => ({
  people: [
    {
      id: MOCK_AUTHOR_PERSON_ID,
      name: MOCK_PERSON_NAME,
      role: MOCK_PERSON_ROLE,
    },
  ],
  accountName: MOCK_ACCOUNT_NAME,
  ...overrides,
});

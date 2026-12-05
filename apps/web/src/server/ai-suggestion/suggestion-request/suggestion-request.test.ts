import { AI_ASSIST_FIELD } from '@shinefold/config/constants';
import { mockSuggestionRequest } from '@web/testing/server/ai-suggestion/fixtures';

import { suggestionRequestSchema } from './suggestion-request';

describe('suggestionRequestSchema', () => {
  it('accepts a request for distinct fields', () => {
    expect(
      suggestionRequestSchema.safeParse(mockSuggestionRequest()).success,
    ).toBe(true);
  });

  it.each([
    { case: 'no fields', fields: [] },
    {
      case: 'the same field twice',
      fields: [AI_ASSIST_FIELD.TAGS, AI_ASSIST_FIELD.TAGS],
    },
  ])('refuses a request for $case', ({ fields }) => {
    expect(
      suggestionRequestSchema.safeParse(mockSuggestionRequest({ fields }))
        .success,
    ).toBe(false);
  });
});

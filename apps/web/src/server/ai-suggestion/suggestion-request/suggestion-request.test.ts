import { AI_ASSIST_FIELD } from '@shinefold/config/constants';
import {
  mockAssetSuggestionRequest,
  mockSuggestionRequest,
} from '@web/testing/server/ai-suggestion/fixtures';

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

  it('accepts a request for the alt text of an asset', () => {
    expect(
      suggestionRequestSchema.safeParse(mockAssetSuggestionRequest()).success,
    ).toBe(true);
  });

  it.each([
    {
      case: 'both a post and an asset',
      overrides: { postId: mockSuggestionRequest().postId },
    },
    { case: 'neither a post nor an asset', overrides: { assetId: undefined } },
    {
      case: 'an asset and a field other than alt text',
      overrides: { fields: [AI_ASSIST_FIELD.META_TITLE] },
    },
    {
      case: 'an asset and an image key',
      overrides: { imageKey: mockSuggestionRequest().postId },
    },
  ])('refuses a request naming $case', ({ overrides }) => {
    expect(
      suggestionRequestSchema.safeParse(mockAssetSuggestionRequest(overrides))
        .success,
    ).toBe(false);
  });
});

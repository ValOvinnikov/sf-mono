import {
  AI_ASSIST_FIELD,
  POST_TAGS_MAX,
  SEO_META_DESCRIPTION_MAX_LENGTH,
} from '@shinefold/config/constants';
import { AI_SUGGESTION_IMAGE_ALT_MAX_LENGTH } from '@web/constants/ai-suggestion';
import {
  mockShortText,
  mockSuggestionImage,
  mockSuggestionSource,
  mockSuggestionTerm,
  mockTextLongerThan,
} from '@web/testing/server/ai-suggestion/fixtures';

import { toFieldSuggestions } from './to-field-suggestions';

const MOCK_SOURCE = mockSuggestionSource({ image: mockSuggestionImage() });
const [MOCK_TOPIC] = MOCK_SOURCE.topics;
const [MOCK_TAG, MOCK_OTHER_TAG] = MOCK_SOURCE.tags;
const MOCK_TEXT = mockShortText();
const MOCK_UNKNOWN_TERM = mockSuggestionTerm();

describe(toFieldSuggestions, () => {
  it('keeps a text suggestion within its limit, trimmed', () => {
    expect(
      toFieldSuggestions([AI_ASSIST_FIELD.META_DESCRIPTION], MOCK_SOURCE, {
        [AI_ASSIST_FIELD.META_DESCRIPTION]: ` ${MOCK_TEXT} `,
      }),
    ).toEqual({
      suggestions: { [AI_ASSIST_FIELD.META_DESCRIPTION]: MOCK_TEXT },
      unfilled: [],
    });
  });

  it.each([
    {
      case: 'over its limit',
      value: mockTextLongerThan(SEO_META_DESCRIPTION_MAX_LENGTH),
    },
    { case: 'blank', value: ' ' },
    { case: 'missing', value: undefined },
  ])('leaves a text field unfilled when the answer is $case', ({ value }) => {
    expect(
      toFieldSuggestions([AI_ASSIST_FIELD.META_DESCRIPTION], MOCK_SOURCE, {
        [AI_ASSIST_FIELD.META_DESCRIPTION]: value,
      }),
    ).toEqual({
      suggestions: {},
      unfilled: [AI_ASSIST_FIELD.META_DESCRIPTION],
    });
  });

  it("keeps only the site's own tags, once each", () => {
    expect(
      toFieldSuggestions([AI_ASSIST_FIELD.TAGS], MOCK_SOURCE, {
        [AI_ASSIST_FIELD.TAGS]: [
          MOCK_TAG?.id,
          MOCK_UNKNOWN_TERM.id,
          MOCK_OTHER_TAG?.id,
          MOCK_TAG?.id,
        ],
      }).suggestions,
    ).toEqual({ [AI_ASSIST_FIELD.TAGS]: [MOCK_TAG?.id, MOCK_OTHER_TAG?.id] });
  });

  it('keeps no more tags than a post can carry', () => {
    const tags = Array.from({ length: POST_TAGS_MAX + 1 }, mockSuggestionTerm);
    const ids = tags.map(({ id }) => id);

    expect(
      toFieldSuggestions(
        [AI_ASSIST_FIELD.TAGS],
        mockSuggestionSource({ tags }),
        {
          [AI_ASSIST_FIELD.TAGS]: ids,
        },
      ).suggestions,
    ).toEqual({ [AI_ASSIST_FIELD.TAGS]: ids.slice(0, POST_TAGS_MAX) });
  });

  it('says no tag fits when the site has none', () => {
    expect(
      toFieldSuggestions(
        [AI_ASSIST_FIELD.TAGS],
        mockSuggestionSource({ tags: [] }),
        {},
      ).suggestions,
    ).toEqual({ [AI_ASSIST_FIELD.TAGS]: [] });
  });

  it.each([
    {
      case: "one of the site's topics",
      value: MOCK_TOPIC?.id,
      expected: MOCK_TOPIC?.id,
    },
    { case: 'none fitting', value: null, expected: null },
  ])('keeps a topic answer of $case', ({ value, expected }) => {
    expect(
      toFieldSuggestions([AI_ASSIST_FIELD.TOPIC], MOCK_SOURCE, {
        [AI_ASSIST_FIELD.TOPIC]: value,
      }).suggestions,
    ).toEqual({ [AI_ASSIST_FIELD.TOPIC]: expected });
  });

  it("leaves the topic unfilled when the answer is not one of the site's topics", () => {
    expect(
      toFieldSuggestions([AI_ASSIST_FIELD.TOPIC], MOCK_SOURCE, {
        [AI_ASSIST_FIELD.TOPIC]: MOCK_UNKNOWN_TERM.id,
      }).unfilled,
    ).toEqual([AI_ASSIST_FIELD.TOPIC]);
  });

  it('gives a decorative image no alt text', () => {
    expect(
      toFieldSuggestions([AI_ASSIST_FIELD.IMAGE_ALT], MOCK_SOURCE, {
        [AI_ASSIST_FIELD.IMAGE_ALT]: null,
      }).suggestions,
    ).toEqual({ [AI_ASSIST_FIELD.IMAGE_ALT]: null });
  });

  it.each([
    {
      case: 'there is no image to describe',
      source: mockSuggestionSource(),
      value: MOCK_TEXT,
    },
    {
      case: 'the alt text runs over its limit',
      source: MOCK_SOURCE,
      value: mockTextLongerThan(AI_SUGGESTION_IMAGE_ALT_MAX_LENGTH),
    },
  ])('leaves the alt text unfilled when $case', ({ source, value }) => {
    expect(
      toFieldSuggestions([AI_ASSIST_FIELD.IMAGE_ALT], source, {
        [AI_ASSIST_FIELD.IMAGE_ALT]: value,
      }).unfilled,
    ).toEqual([AI_ASSIST_FIELD.IMAGE_ALT]);
  });
});

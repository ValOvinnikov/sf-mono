import { AI_ASSIST_FIELD } from '@shinefold/config/constants';
import {
  mockShortText,
  mockSuggestionTerm,
} from '@web/testing/server/ai-suggestion/fixtures';

import { countAssistsToClaim, countUnspentAssists } from './count-assists';

const MOCK_TOPIC_ID = mockSuggestionTerm().id;
const MOCK_TAG_IDS = [mockSuggestionTerm().id];
const MOCK_TEXT = mockShortText();

describe(countAssistsToClaim, () => {
  it('claims one assist for a topic and tags asked together', () => {
    expect(
      countAssistsToClaim([AI_ASSIST_FIELD.TOPIC, AI_ASSIST_FIELD.TAGS]),
    ).toBe(1);
  });

  it.each([AI_ASSIST_FIELD.TOPIC, AI_ASSIST_FIELD.TAGS])(
    'claims one assist for %s asked alone',
    (field) => {
      expect(countAssistsToClaim([field])).toBe(1);
    },
  );

  it('claims one assist for each other field beside the pair', () => {
    expect(
      countAssistsToClaim([
        AI_ASSIST_FIELD.META_TITLE,
        AI_ASSIST_FIELD.TOPIC,
        AI_ASSIST_FIELD.TAGS,
        AI_ASSIST_FIELD.IMAGE_ALT,
      ]),
    ).toBe(3);
  });
});

describe(countUnspentAssists, () => {
  it.each([
    {
      case: 'both filled',
      suggestions: {
        [AI_ASSIST_FIELD.TOPIC]: MOCK_TOPIC_ID,
        [AI_ASSIST_FIELD.TAGS]: MOCK_TAG_IDS,
      },
      unfilled: [],
    },
    {
      case: 'only the topic filled',
      suggestions: {
        [AI_ASSIST_FIELD.TOPIC]: MOCK_TOPIC_ID,
        [AI_ASSIST_FIELD.TAGS]: [],
      },
      unfilled: [],
    },
    {
      case: 'only the tags filled',
      suggestions: { [AI_ASSIST_FIELD.TAGS]: MOCK_TAG_IDS },
      unfilled: [AI_ASSIST_FIELD.TOPIC],
    },
  ])(
    'keeps the one assist of a topic and tags with $case',
    ({ suggestions, unfilled }) => {
      expect(countUnspentAssists({ suggestions, unfilled })).toBe(0);
    },
  );

  it.each([
    {
      case: 'answered as none fitting',
      suggestions: {
        [AI_ASSIST_FIELD.TOPIC]: null,
        [AI_ASSIST_FIELD.TAGS]: [],
      },
      unfilled: [],
    },
    {
      case: 'left unfilled',
      suggestions: {},
      unfilled: [AI_ASSIST_FIELD.TOPIC, AI_ASSIST_FIELD.TAGS],
    },
  ])(
    'gives back the one assist of a topic and tags $case',
    ({ suggestions, unfilled }) => {
      expect(countUnspentAssists({ suggestions, unfilled })).toBe(1);
    },
  );

  it('gives back the assist of a topic asked alone that fits none', () => {
    expect(
      countUnspentAssists({
        suggestions: { [AI_ASSIST_FIELD.TOPIC]: null },
        unfilled: [],
      }),
    ).toBe(1);
  });

  it('gives back the assist of each other unfilled field beside a filled pair', () => {
    expect(
      countUnspentAssists({
        suggestions: {
          [AI_ASSIST_FIELD.TOPIC]: MOCK_TOPIC_ID,
          [AI_ASSIST_FIELD.TAGS]: [],
          [AI_ASSIST_FIELD.META_TITLE]: MOCK_TEXT,
          [AI_ASSIST_FIELD.IMAGE_ALT]: null,
        },
        unfilled: [AI_ASSIST_FIELD.META_DESCRIPTION],
      }),
    ).toBe(2);
  });
});

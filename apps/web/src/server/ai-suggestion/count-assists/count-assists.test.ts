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
  it.each([
    {
      case: 'a topic and tags asked together',
      fields: [AI_ASSIST_FIELD.TOPIC, AI_ASSIST_FIELD.TAGS],
      assists: 1,
    },
    { case: 'a topic alone', fields: [AI_ASSIST_FIELD.TOPIC], assists: 1 },
    { case: 'tags alone', fields: [AI_ASSIST_FIELD.TAGS], assists: 1 },
    {
      case: 'the pair beside two other fields',
      fields: [
        AI_ASSIST_FIELD.META_TITLE,
        AI_ASSIST_FIELD.TOPIC,
        AI_ASSIST_FIELD.TAGS,
        AI_ASSIST_FIELD.IMAGE_ALT,
      ],
      assists: 3,
    },
  ])('claims $assists for $case', ({ fields, assists }) => {
    expect(countAssistsToClaim(fields)).toBe(assists);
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
      case: 'a topic and tags answered as none fitting',
      suggestions: {
        [AI_ASSIST_FIELD.TOPIC]: null,
        [AI_ASSIST_FIELD.TAGS]: [],
      },
      unfilled: [],
      assists: 1,
    },
    {
      case: 'a topic and tags left unfilled',
      suggestions: {},
      unfilled: [AI_ASSIST_FIELD.TOPIC, AI_ASSIST_FIELD.TAGS],
      assists: 1,
    },
    {
      case: 'a topic asked alone that fits none',
      suggestions: { [AI_ASSIST_FIELD.TOPIC]: null },
      unfilled: [],
      assists: 1,
    },
    {
      case: 'each other unfilled field beside a filled pair',
      suggestions: {
        [AI_ASSIST_FIELD.TOPIC]: MOCK_TOPIC_ID,
        [AI_ASSIST_FIELD.TAGS]: [],
        [AI_ASSIST_FIELD.META_TITLE]: MOCK_TEXT,
        [AI_ASSIST_FIELD.IMAGE_ALT]: null,
      },
      unfilled: [AI_ASSIST_FIELD.META_DESCRIPTION],
      assists: 2,
    },
  ])('gives back $assists for $case', ({ suggestions, unfilled, assists }) => {
    expect(countUnspentAssists({ suggestions, unfilled })).toBe(assists);
  });
});

import { faker } from '@faker-js/faker';
import { ANSWERS_CASE_TITLE } from '@shinefold/config/testing/content-model/case-title';
import {
  mockLocalizedEntry,
  mockTextBlock,
} from '@shinefold/config/testing/content-model/content-value';
import { mockFieldScope } from '@shinefold/config/testing/content-model/field-scope';

import {
  LOCALE_ISO_CODES,
  TIMELINE_ITEM_BODY_MAX_LENGTH,
} from '@shinefold/config/constants';

import { isEachTimelineItemBodyShort } from './timeline-item';

faker.seed(8370);

const { EN, NL } = LOCALE_ISO_CODES;

const MOCK_HALF = faker.string.alpha(TIMELINE_ITEM_BODY_MAX_LENGTH / 2);

describe(isEachTimelineItemBodyShort, () => {
  it.each([
    {
      case: 'a body of exactly the limit',
      value: [
        mockLocalizedEntry(EN, [mockTextBlock(MOCK_HALF.slice(1), MOCK_HALF)]),
      ],
      expected: true,
    },
    {
      case: 'a body over the limit once the space between spans is counted',
      value: [mockLocalizedEntry(EN, [mockTextBlock(MOCK_HALF, MOCK_HALF)])],
      expected: false,
    },
    {
      case: 'a body over the limit in one language only',
      value: [
        mockLocalizedEntry(EN, [mockTextBlock(MOCK_HALF)]),
        mockLocalizedEntry(NL, [
          mockTextBlock(MOCK_HALF),
          mockTextBlock(MOCK_HALF),
        ]),
      ],
      expected: false,
    },
    { case: 'an item with no body', value: undefined, expected: true },
  ])(ANSWERS_CASE_TITLE, ({ value, expected }) => {
    expect(isEachTimelineItemBodyShort(mockFieldScope({ value }))).toBe(
      expected,
    );
  });
});

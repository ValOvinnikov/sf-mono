import { faker } from '@faker-js/faker';
import {
  mockLocalizedEntry,
  mockRuleScope,
} from '@shinefold/config/testing/content-model/content-value';

import {
  LOCALE_ISO_CODES,
  TIMELINE_MARKER_STYLE,
} from '@shinefold/config/constants';

import { checkTimelineMarkerRequired } from './timeline-marker-required';

faker.seed(8368);

const { LABELLED, NUMBERED } = TIMELINE_MARKER_STYLE;

const MOCK_MARKER = [
  mockLocalizedEntry(
    LOCALE_ISO_CODES.EN,
    faker.date.past().getFullYear().toString(),
  ),
];

describe(checkTimelineMarkerRequired, () => {
  it.each([
    {
      case: 'a labelled timeline item with no marker',
      markerStyle: LABELLED,
      value: undefined,
      expected: [{}],
    },
    {
      case: 'a labelled timeline item with a marker',
      markerStyle: LABELLED,
      value: MOCK_MARKER,
      expected: [],
    },
    {
      case: 'a numbered timeline item with no marker',
      markerStyle: NUMBERED,
      value: undefined,
      expected: [],
    },
  ])('reads $case', ({ markerStyle, value, expected }) => {
    expect(
      checkTimelineMarkerRequired(
        mockRuleScope({ value, document: { markerStyle } }),
      ),
    ).toEqual(expected);
  });
});

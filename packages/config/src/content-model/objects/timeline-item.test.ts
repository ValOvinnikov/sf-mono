import { faker } from '@faker-js/faker';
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

const isShort = (value: unknown) =>
  isEachTimelineItemBodyShort(mockFieldScope({ value }));

describe(isEachTimelineItemBodyShort, () => {
  it('passes a body of exactly the limit', () => {
    expect(
      isShort([
        mockLocalizedEntry(EN, [mockTextBlock(MOCK_HALF.slice(1), MOCK_HALF)]),
      ]),
    ).toBe(true);
  });

  it('counts the space between spans, as the Studio does', () => {
    expect(
      isShort([mockLocalizedEntry(EN, [mockTextBlock(MOCK_HALF, MOCK_HALF)])]),
    ).toBe(false);
  });

  it('reports a body over the limit in any one language', () => {
    expect(
      isShort([
        mockLocalizedEntry(EN, [mockTextBlock(MOCK_HALF)]),
        mockLocalizedEntry(NL, [
          mockTextBlock(MOCK_HALF),
          mockTextBlock(MOCK_HALF),
        ]),
      ]),
    ).toBe(false);
  });

  it('passes an item with no body', () => {
    expect(isShort(undefined)).toBe(true);
  });
});

import {
  MOCK_CONTENT_DOCUMENT_ID,
  mockLocalizedString,
} from '@platform/testing/content-editor/fixtures';
import { PRICE_PERIOD } from '@shinefold/config/constants';
import type { TContentValue } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentDocument } from '@shinefold/config/types';

const repeaterFaker = createMockFaker(8486);

export const MOCK_TIER_NAME = repeaterFaker.commerce.productName();
export const MOCK_OTHER_TIER_NAME = repeaterFaker.commerce.department();
export const MOCK_LONG_TIER_NAME = repeaterFaker.lorem.words(12);
export const MOCK_HIGHLIGHT_LABEL = repeaterFaker.lorem.words(2);
export const MOCK_PRICE_LABEL = repeaterFaker.lorem.word();
export const MOCK_FEATURE_TEXT = repeaterFaker.lorem.words(3);
export const MOCK_OTHER_FEATURE_TEXT = repeaterFaker.lorem.words(4);
const MOCK_PRICE_AMOUNT = 12;
export const MOCK_TIMELINE_MARKER = '2019';
export const MOCK_TIMELINE_HEADING = repeaterFaker.lorem.words(2);
export const MOCK_STAT_VALUE = '98%';
export const MOCK_STAT_LABEL = repeaterFaker.lorem.word();
export const MOCK_LOGO_NAME = repeaterFaker.company.name();

export const REPEATER = {
  PRICING: { type: 'module_pricing', list: 'tiers' },
  TIMELINE: { type: 'module_timeline', list: 'items' },
  STATS: { type: 'module_stats', list: 'stats' },
  LOGO_WALL: { type: 'module_logoWall', list: 'logos' },
} as const;

const member = (type: string, fields: TContentValue): TContentValue => ({
  _key: repeaterFaker.string.alphanumeric(12),
  _type: type,
  ...fields,
});

export const mockPricingPrice = (overrides: TContentValue = {}) =>
  member('pricingPrice', {
    period: PRICE_PERIOD.MONTH,
    amount: MOCK_PRICE_AMOUNT,
    ...overrides,
  });

export const mockPricingFeature = (text: string) =>
  member('pricingFeature', { text: mockLocalizedString(text) });

export const mockPricingTier = (overrides: TContentValue = {}) =>
  member('pricingTier', {
    name: mockLocalizedString(MOCK_TIER_NAME),
    prices: [mockPricingPrice()],
    ...overrides,
  });

export const mockTimelineItem = (overrides: TContentValue = {}) =>
  member('timelineItem', {
    marker: mockLocalizedString(MOCK_TIMELINE_MARKER),
    heading: mockLocalizedString(MOCK_TIMELINE_HEADING),
    ...overrides,
  });

export const mockStat = (overrides: TContentValue = {}) =>
  member('stat', {
    value: mockLocalizedString(MOCK_STAT_VALUE),
    label: mockLocalizedString(MOCK_STAT_LABEL),
    ...overrides,
  });

export const mockLogoItem = (overrides: TContentValue = {}) =>
  member('logoItem', {
    name: MOCK_LOGO_NAME,
    ...overrides,
  });

export const mockModuleDocument = (
  type: string,
  list: string,
  members: readonly TContentValue[],
): TContentDocument => ({
  _id: MOCK_CONTENT_DOCUMENT_ID,
  _type: type,
  [list]: members,
});

import { faker } from '@faker-js/faker';
import {
  mockLocalizedEntry,
  mockRuleScope,
} from '@shinefold/config/testing/content-model/content-value';

import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { checkImageAltFilled } from './image-alt-filled';

faker.seed(8368);

const MOCK_ASSET = { _ref: faker.string.alphanumeric(20) };
const MOCK_ALT = [mockLocalizedEntry(LOCALE_ISO_CODES.EN, faker.lorem.words())];

describe(checkImageAltFilled, () => {
  it.each([
    {
      case: 'an image with no alt text',
      parent: { asset: MOCK_ASSET },
      value: undefined,
      expected: [{}],
    },
    {
      case: 'an image with alt text',
      parent: { asset: MOCK_ASSET },
      value: MOCK_ALT,
      expected: [],
    },
    { case: 'no image', parent: {}, value: undefined, expected: [] },
  ])('reads $case', ({ parent, value, expected }) => {
    expect(checkImageAltFilled(mockRuleScope({ parent, value }))).toEqual(
      expected,
    );
  });
});

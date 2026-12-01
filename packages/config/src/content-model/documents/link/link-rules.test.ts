import { faker } from '@faker-js/faker';
import { ANSWERS_CASE_TITLE } from '@shinefold/config/testing/content-model/case-title';
import { mockLocalizedEntry } from '@shinefold/config/testing/content-model/content-value';
import { mockFieldScope } from '@shinefold/config/testing/content-model/field-scope';

import { LINK_TYPE, LOCALE_ISO_CODES } from '@shinefold/config/constants';

import {
  hasExternalUrl,
  hasLinkLabel,
  isEveryExternalUrlWebAddress,
  isInternalPageSet,
  isWebAddress,
  LINK_TYPE_FIELD,
} from './link-rules';

faker.seed(8374);

const { EN, NL } = LOCALE_ISO_CODES;
const { INTERNAL, EXTERNAL } = LINK_TYPE;

const MOCK_WEB_ADDRESS = faker.internet.url();
const MOCK_MAIL_ADDRESS = `mailto:${faker.internet.email()}`;
const MOCK_PAGE = { _ref: faker.string.alphanumeric(20) };
const MOCK_BLANK = '   ';

const toLinkScope = (linkType: string, value: unknown) =>
  mockFieldScope({ document: { [LINK_TYPE_FIELD]: linkType }, value });

describe(isWebAddress, () => {
  it.each([
    { case: 'an https address', address: MOCK_WEB_ADDRESS, expected: true },
    { case: 'an http address', address: 'http://example.com', expected: true },
    { case: 'a mail address', address: MOCK_MAIL_ADDRESS, expected: false },
    { case: 'a site path', address: '/about', expected: false },
    { case: 'an address with no host', address: 'https://', expected: false },
  ])(ANSWERS_CASE_TITLE, ({ address, expected }) => {
    expect(isWebAddress(address)).toBe(expected);
  });
});

describe(hasLinkLabel, () => {
  it.each([
    { case: 'no labels', value: undefined, expected: false },
    {
      case: 'only blank labels',
      value: [mockLocalizedEntry(EN, MOCK_BLANK)],
      expected: false,
    },
    {
      case: 'a label in a language other than the default',
      value: [mockLocalizedEntry(NL, faker.lorem.word())],
      expected: true,
    },
  ])(ANSWERS_CASE_TITLE, ({ value, expected }) => {
    expect(hasLinkLabel(mockFieldScope({ value }))).toBe(expected);
  });
});

describe(isInternalPageSet, () => {
  it.each([
    {
      case: 'an internal link with a page',
      linkType: INTERNAL,
      value: MOCK_PAGE,
      expected: true,
    },
    {
      case: 'an internal link without a page',
      linkType: INTERNAL,
      value: undefined,
      expected: false,
    },
    {
      case: 'an external link without a page',
      linkType: EXTERNAL,
      value: undefined,
      expected: true,
    },
  ])(ANSWERS_CASE_TITLE, ({ linkType, value, expected }) => {
    expect(isInternalPageSet(toLinkScope(linkType, value))).toBe(expected);
  });
});

const urlCases = [
  {
    case: 'an external link without an address',
    linkType: EXTERNAL,
    value: [mockLocalizedEntry(EN, MOCK_BLANK)],
    hasUrl: false,
    isWebAddressOnly: true,
  },
  {
    case: 'an external link with web addresses',
    linkType: EXTERNAL,
    value: [mockLocalizedEntry(EN, MOCK_WEB_ADDRESS)],
    hasUrl: true,
    isWebAddressOnly: true,
  },
  {
    case: 'an external link with a mail address',
    linkType: EXTERNAL,
    value: [
      mockLocalizedEntry(EN, MOCK_WEB_ADDRESS),
      mockLocalizedEntry(NL, MOCK_MAIL_ADDRESS),
    ],
    hasUrl: true,
    isWebAddressOnly: false,
  },
  {
    case: 'an internal link with a mail address',
    linkType: INTERNAL,
    value: [mockLocalizedEntry(EN, MOCK_MAIL_ADDRESS)],
    hasUrl: true,
    isWebAddressOnly: true,
  },
  {
    case: 'an internal link without an address',
    linkType: INTERNAL,
    value: undefined,
    hasUrl: true,
    isWebAddressOnly: true,
  },
];

describe(hasExternalUrl, () => {
  it.each(urlCases)(ANSWERS_CASE_TITLE, ({ linkType, value, hasUrl }) => {
    expect(hasExternalUrl(toLinkScope(linkType, value))).toBe(hasUrl);
  });
});

describe(isEveryExternalUrlWebAddress, () => {
  it.each(urlCases)(
    ANSWERS_CASE_TITLE,
    ({ linkType, value, isWebAddressOnly }) => {
      expect(isEveryExternalUrlWebAddress(toLinkScope(linkType, value))).toBe(
        isWebAddressOnly,
      );
    },
  );
});

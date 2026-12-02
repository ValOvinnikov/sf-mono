import { faker } from '@faker-js/faker';
import { ANSWERS_CASE_TITLE } from '@shinefold/config/testing/content-model/case-title';
import {
  mockLocalizedEntry,
  mockRuleScope,
} from '@shinefold/config/testing/content-model/content-value';

import {
  LINK_ADDRESS_PROBLEM,
  LINK_TYPE,
  LOCALE_ISO_CODES,
} from '@shinefold/config/constants';

import { checkLinkAddress, checkLinkAddressField } from './link-address';

faker.seed(8370);

const { EN, NL } = LOCALE_ISO_CODES;

const MOCK_WEB_ADDRESS = faker.internet.url();
const MOCK_BARE_HOST = faker.internet.domainName();
const MOCK_MAIL_ADDRESS = `mailto:${faker.internet.email()}`;
const MOCK_MISSING = [{ params: { reason: LINK_ADDRESS_PROBLEM.MISSING } }];
const MOCK_INVALID = [{ params: { reason: LINK_ADDRESS_PROBLEM.INVALID } }];

const checkExternal = (value: unknown) =>
  checkLinkAddressField(
    mockRuleScope({ value, document: { linkType: LINK_TYPE.EXTERNAL } }),
  );

describe(checkLinkAddress, () => {
  it.each([
    { case: 'a web address', address: MOCK_WEB_ADDRESS, expected: [] },
    { case: 'a blank address', address: ' ', expected: MOCK_MISSING },
    {
      case: 'a host without a scheme',
      address: MOCK_BARE_HOST,
      expected: MOCK_INVALID,
    },
    {
      case: 'another scheme',
      address: MOCK_MAIL_ADDRESS,
      expected: MOCK_INVALID,
    },
  ])(ANSWERS_CASE_TITLE, ({ address, expected }) => {
    expect(checkLinkAddress(address)).toEqual(expected);
  });
});

describe(checkLinkAddressField, () => {
  it('reports the same problem for an address inside a link as for the address alone', () => {
    expect(checkExternal([mockLocalizedEntry(EN, MOCK_BARE_HOST)])).toEqual(
      checkLinkAddress(MOCK_BARE_HOST),
    );
  });

  it.each([
    { case: 'no address in any language', value: [], expected: MOCK_MISSING },
    {
      case: 'one language with an invalid address',
      value: [
        mockLocalizedEntry(EN, MOCK_WEB_ADDRESS),
        mockLocalizedEntry(NL, MOCK_BARE_HOST),
      ],
      expected: MOCK_INVALID,
    },
    {
      case: 'a web address in one language only',
      value: [mockLocalizedEntry(NL, MOCK_WEB_ADDRESS)],
      expected: [],
    },
  ])('answers $case on an external link', ({ value, expected }) => {
    expect(checkExternal(value)).toEqual(expected);
  });

  it('passes an internal link with no address', () => {
    expect(
      checkLinkAddressField(
        mockRuleScope({ document: { linkType: LINK_TYPE.INTERNAL } }),
      ),
    ).toEqual([]);
  });
});

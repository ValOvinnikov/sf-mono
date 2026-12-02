import { faker } from '@faker-js/faker';
import { ANSWERS_CASE_TITLE } from '@shinefold/config/testing/content-model/case-title';
import {
  mockLocalizedEntry,
  mockReference,
} from '@shinefold/config/testing/content-model/content-value';
import { mockFieldScope } from '@shinefold/config/testing/content-model/field-scope';

import { LINK_TYPE, LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { hasLinkLabel, isInternalPageSet, LINK_TYPE_FIELD } from './link-rules';

faker.seed(8374);

const { EN, NL } = LOCALE_ISO_CODES;
const { INTERNAL, EXTERNAL } = LINK_TYPE;

const MOCK_PAGE = mockReference();
const MOCK_BLANK = '   ';

const toLinkScope = (linkType: string, value: unknown) =>
  mockFieldScope({ document: { [LINK_TYPE_FIELD]: linkType }, value });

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

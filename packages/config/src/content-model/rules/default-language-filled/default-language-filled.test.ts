import { faker } from '@faker-js/faker';
import { mockContentModelContext } from '@shinefold/config/testing/content-model/content-model-context';
import {
  mockLocalizedEntry,
  mockReference,
  mockRuleScope,
  mockTextBlock,
} from '@shinefold/config/testing/content-model/content-value';

import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { checkDefaultLanguageFilled } from './default-language-filled';

faker.seed(8368);

const { EN, NL } = LOCALE_ISO_CODES;

const MOCK_TEXT = faker.lorem.words();
const MOCK_REQUIRES_TEXT = { isTextRequired: true };

describe(checkDefaultLanguageFilled, () => {
  it.each([
    {
      case: 'text in the default language',
      value: [mockLocalizedEntry(EN, MOCK_TEXT)],
      params: {},
      expected: [],
    },
    {
      case: 'blank text',
      value: [mockLocalizedEntry(EN, ' ')],
      params: {},
      expected: [{}],
    },
    {
      case: 'text only in another language',
      value: [mockLocalizedEntry(NL, MOCK_TEXT)],
      params: {},
      expected: [{}],
    },
    { case: 'an unset field', value: undefined, params: {}, expected: [{}] },
    {
      case: 'a set reference',
      value: [mockLocalizedEntry(EN, mockReference())],
      params: {},
      expected: [],
    },
    {
      case: 'blocks in the default language',
      value: [mockLocalizedEntry(EN, [mockTextBlock('')])],
      params: {},
      expected: [],
    },
    {
      case: 'no blocks',
      value: [mockLocalizedEntry(EN, [])],
      params: {},
      expected: [{}],
    },
    {
      case: 'blocks with words when words are required',
      value: [mockLocalizedEntry(EN, [mockTextBlock(MOCK_TEXT)])],
      params: MOCK_REQUIRES_TEXT,
      expected: [],
    },
    {
      case: 'blank blocks when words are required',
      value: [mockLocalizedEntry(EN, [mockTextBlock('')])],
      params: MOCK_REQUIRES_TEXT,
      expected: [{}],
    },
  ])('reads $case', ({ value, params, expected }) => {
    expect(
      checkDefaultLanguageFilled(mockRuleScope({ value, params })),
    ).toEqual(expected);
  });

  it.each([
    { case: 'a null block', blocks: [null] },
    { case: 'children that are not a list', blocks: [{ children: 'x' }] },
    { case: 'a null span', blocks: [{ children: [null] }] },
  ])('reports malformed blocks holding $case as unfilled', ({ blocks }) => {
    expect(
      checkDefaultLanguageFilled(
        mockRuleScope({
          value: [mockLocalizedEntry(EN, blocks)],
          params: MOCK_REQUIRES_TEXT,
        }),
      ),
    ).toEqual([{}]);
  });

  it('answers from the default language the context gives', () => {
    const value = [mockLocalizedEntry(NL, MOCK_TEXT)];

    expect([
      checkDefaultLanguageFilled(
        mockRuleScope({
          value,
          context: mockContentModelContext({ defaultLanguage: NL }),
        }),
      ),
      checkDefaultLanguageFilled(mockRuleScope({ value })),
    ]).toEqual([[], [{}]]);
  });
});

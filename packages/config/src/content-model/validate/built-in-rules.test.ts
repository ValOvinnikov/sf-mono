import { faker } from '@faker-js/faker';
import { field } from '@shinefold/config/content-model/format';
import {
  mockContentKey,
  mockLocalizedEntry,
  mockReference,
} from '@shinefold/config/testing/content-model/content-value';

import {
  CONTENT_RULE,
  LOCALE_ISO_CODES,
  RULE_MEASURE,
  URI_SCHEME,
} from '@shinefold/config/constants';

import { builtInRuleChecks } from './built-in-rules';

faker.seed(8368);

const MOCK_LIMIT = faker.number.int({ min: 3, max: 9 });
const MOCK_TEXT = faker.lorem.word();
const MOCK_REFERENCE = mockReference();
const MOCK_HOST = faker.internet.domainName();
const MOCK_HTTPS_URL = `${URI_SCHEME.HTTPS}://${MOCK_HOST}/`;
const MOCK_LIMIT_PARAMS = { params: { limit: MOCK_LIMIT } };
const REPORTED = [{}];
const PASSED: never[] = [];
const REPORTS_CASE = 'reports $case';
const UNSET_CASE = 'an unset value';

const MOCK_STRING_FIELD = field.string();
const MOCK_NUMBER_FIELD = field.number();
const MOCK_ARRAY_FIELD = field.array({ of: [field.string()] });
const MOCK_IMAGE_FIELD = field.image();
const toText = (length: number) => faker.string.alpha(length);

describe(CONTENT_RULE.REQUIRED, () => {
  const check = builtInRuleChecks[CONTENT_RULE.REQUIRED];

  it.each([
    {
      case: UNSET_CASE,
      target: MOCK_STRING_FIELD,
      value: undefined,
      expected: REPORTED,
    },
    {
      case: 'an empty string',
      target: MOCK_STRING_FIELD,
      value: '',
      expected: REPORTED,
    },
    {
      case: 'an empty list',
      target: MOCK_ARRAY_FIELD,
      value: [],
      expected: REPORTED,
    },
    {
      case: 'an object holding only system keys',
      target: field.object({ fields: [] }),
      value: { _type: MOCK_TEXT },
      expected: REPORTED,
    },
    {
      case: 'an image with alt text and a focal point but no asset',
      target: MOCK_IMAGE_FIELD,
      value: { alt: MOCK_TEXT, hotspot: { x: 0 } },
      expected: REPORTED,
    },
    {
      case: 'a slug with no current value',
      target: field.slug(),
      value: { _type: 'slug' },
      expected: REPORTED,
    },
    {
      case: 'a reference with no target',
      target: field.reference({ to: [MOCK_TEXT] }),
      value: { _type: 'reference' },
      expected: REPORTED,
    },
    {
      case: 'an image with an asset',
      target: MOCK_IMAGE_FIELD,
      value: { asset: MOCK_REFERENCE },
      expected: PASSED,
    },
    { case: 'a zero', target: MOCK_NUMBER_FIELD, value: 0, expected: PASSED },
    {
      case: 'a false switch',
      target: field.boolean(),
      value: false,
      expected: PASSED,
    },
  ])(REPORTS_CASE, ({ target, value, expected }) => {
    expect(check(target, value, 0)).toEqual(expected);
  });
});

describe.each([
  { code: CONTENT_RULE.MIN, under: MOCK_LIMIT - 1, over: MOCK_LIMIT + 1 },
  { code: CONTENT_RULE.MAX, under: MOCK_LIMIT + 1, over: MOCK_LIMIT - 1 },
])('$code', ({ code, under, over }) => {
  const check = builtInRuleChecks[code];

  it.each([
    { case: 'a number', value: under, measure: RULE_MEASURE.NUMBER },
    {
      case: 'a string length',
      value: toText(under),
      measure: RULE_MEASURE.TEXT,
    },
    {
      case: 'a list length',
      value: Array.from({ length: under }, () => MOCK_TEXT),
      measure: RULE_MEASURE.ITEMS,
    },
  ])('reports $case beyond the limit', ({ value, measure }) => {
    expect(check(MOCK_STRING_FIELD, value, MOCK_LIMIT)).toEqual([
      { params: { limit: MOCK_LIMIT, measure } },
    ]);
  });

  it.each([
    { case: 'a value within the limit', value: over },
    { case: 'a value at the limit', value: MOCK_LIMIT },
    { case: UNSET_CASE, value: undefined },
  ])('passes $case', ({ value }) => {
    expect(check(MOCK_NUMBER_FIELD, value, MOCK_LIMIT)).toEqual(PASSED);
  });
});

describe(CONTENT_RULE.MAX_LENGTH, () => {
  const check = builtInRuleChecks[CONTENT_RULE.MAX_LENGTH];
  const localized = field.localized(MOCK_TEXT, field.string());
  const { EN, NL } = LOCALE_ISO_CODES;

  it.each([
    {
      case: 'a string over the limit',
      target: MOCK_STRING_FIELD,
      value: toText(MOCK_LIMIT + 1),
      expected: [MOCK_LIMIT_PARAMS],
    },
    {
      case: 'one language over the limit',
      target: localized,
      value: [
        mockLocalizedEntry(EN, toText(MOCK_LIMIT)),
        mockLocalizedEntry(NL, toText(MOCK_LIMIT + 1)),
      ],
      expected: [MOCK_LIMIT_PARAMS],
    },
    {
      case: 'every language within the limit',
      target: localized,
      value: [mockLocalizedEntry(EN, toText(MOCK_LIMIT))],
      expected: PASSED,
    },
  ])(REPORTS_CASE, ({ target, value, expected }) => {
    expect(check(target, value, MOCK_LIMIT)).toEqual(expected);
  });
});

describe(CONTENT_RULE.UNIQUE, () => {
  const check = builtInRuleChecks[CONTENT_RULE.UNIQUE];

  it('reports every member that repeats another, ignoring keys', () => {
    const [first, second] = [mockContentKey(), mockContentKey()];

    expect(
      check(
        MOCK_ARRAY_FIELD,
        [
          { _key: first, ...MOCK_REFERENCE },
          { _key: mockContentKey(), ...mockReference() },
          { _key: second, ...MOCK_REFERENCE },
        ],
        0,
      ),
    ).toEqual([{ path: [{ _key: first }] }, { path: [{ _key: second }] }]);
  });

  it('passes distinct members', () => {
    expect(check(MOCK_ARRAY_FIELD, [MOCK_TEXT, MOCK_HOST], 0)).toEqual(PASSED);
  });
});

describe(CONTENT_RULE.INTEGER, () => {
  it.each([
    { case: 'a fraction', value: 1.5, expected: REPORTED },
    { case: 'a whole number', value: MOCK_LIMIT, expected: PASSED },
  ])(REPORTS_CASE, ({ value, expected }) => {
    expect(
      builtInRuleChecks[CONTENT_RULE.INTEGER](MOCK_NUMBER_FIELD, value, 0),
    ).toEqual(expected);
  });
});

describe(CONTENT_RULE.PRECISION, () => {
  it.each([
    {
      case: 'more decimals than allowed',
      value: 1.234,
      expected: [{ params: { limit: 2 } }],
    },
    { case: 'decimals within the limit', value: 1.23, expected: PASSED },
  ])(REPORTS_CASE, ({ value, expected }) => {
    expect(
      builtInRuleChecks[CONTENT_RULE.PRECISION](MOCK_NUMBER_FIELD, value, 2),
    ).toEqual(expected);
  });
});

describe(CONTENT_RULE.URI, () => {
  const check = builtInRuleChecks[CONTENT_RULE.URI];
  const mailField = field.url(MOCK_TEXT, { schemes: ['mailto'] });

  it.each([
    {
      case: 'text that is not a link',
      target: MOCK_STRING_FIELD,
      value: MOCK_HOST,
      expected: REPORTED,
    },
    {
      case: 'a scheme the field does not allow',
      target: mailField,
      value: MOCK_HTTPS_URL,
      expected: REPORTED,
    },
    {
      case: 'a web link by default',
      target: MOCK_STRING_FIELD,
      value: MOCK_HTTPS_URL,
      expected: PASSED,
    },
    {
      case: 'a scheme the field allows',
      target: mailField,
      value: `mailto:${MOCK_TEXT}@${MOCK_HOST}`,
      expected: PASSED,
    },
    {
      case: UNSET_CASE,
      target: MOCK_STRING_FIELD,
      value: undefined,
      expected: PASSED,
    },
  ])(REPORTS_CASE, ({ target, value, expected }) => {
    expect(check(target, value, 0)).toEqual(expected);
  });
});

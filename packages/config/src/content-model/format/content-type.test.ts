import { faker } from '@faker-js/faker';

import {
  CONTENT_LOOKUP_RULE,
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  FIELD_DISPLAY,
  FIELD_KIND,
  HERO_VARIANT,
  MODULE_KIND,
  REFERENCE_FILTER,
} from '@shinefold/config/constants';

import { contentType } from './content-type';
import { field } from './field';
import { rule } from './rule';

faker.seed(8366);

const MOCK_TYPE_NAME = faker.lorem.word();
const MOCK_FIELD_NAME = faker.lorem.word();
const MOCK_UNDEFINED_VALUE = faker.string.alpha({
  length: 12,
  casing: 'upper',
});

describe(contentType, () => {
  it('accepts a description built from the format vocabulary', () => {
    expect(
      contentType({
        name: MOCK_TYPE_NAME,
        kind: CONTENT_TYPE_KIND.DOCUMENT,
        documentKind: DOCUMENT_KIND.SHARED,
        moduleKind: MODULE_KIND.PROOF,
        fields: [
          field.string(MOCK_FIELD_NAME, {
            options: HERO_VARIANT,
            display: FIELD_DISPLAY.SEGMENTED,
            default: HERO_VARIANT.BANNER,
            rules: [
              rule.required(),
              rule.named(CONTENT_RULE.MAX_WORDS),
              rule.lookup(CONTENT_LOOKUP_RULE.ONE_PER_LANGUAGE),
            ],
          }),
          field.reference('page', {
            to: [MOCK_TYPE_NAME],
            filter: REFERENCE_FILTER.PUBLISHED_POST,
          }),
        ],
      }).name,
    ).toBe(MOCK_TYPE_NAME);
  });

  it('rejects what the format does not define at type-check', () => {
    expectTypeOf([
      contentType({
        name: MOCK_TYPE_NAME,
        kind: CONTENT_TYPE_KIND.DOCUMENT,
        // @ts-expect-error -- not a DOCUMENT_KIND
        documentKind: MOCK_UNDEFINED_VALUE,
        fields: [],
      }),
      contentType({
        name: MOCK_TYPE_NAME,
        kind: CONTENT_TYPE_KIND.DOCUMENT,
        documentKind: DOCUMENT_KIND.SHARED,
        // @ts-expect-error -- not a MODULE_KIND
        moduleKind: MOCK_UNDEFINED_VALUE,
        fields: [],
      }),
      contentType({
        name: MOCK_TYPE_NAME,
        kind: CONTENT_TYPE_KIND.OBJECT,
        // @ts-expect-error -- not a FIELD_KIND
        fields: [{ kind: MOCK_UNDEFINED_VALUE, name: MOCK_FIELD_NAME }],
      }),
      contentType({
        name: MOCK_TYPE_NAME,
        kind: CONTENT_TYPE_KIND.OBJECT,
        fields: [
          // @ts-expect-error -- only the field constructors build a field
          {
            kind: FIELD_KIND.STRING,
            name: MOCK_FIELD_NAME,
            options: HERO_VARIANT,
            display: FIELD_DISPLAY.DROPDOWN,
            default: MOCK_UNDEFINED_VALUE,
          },
        ],
      }),
      field.string(MOCK_FIELD_NAME, {
        options: HERO_VARIANT,
        // @ts-expect-error -- not a FIELD_DISPLAY
        display: MOCK_UNDEFINED_VALUE,
      }),
      field.string(MOCK_FIELD_NAME, {
        options: HERO_VARIANT,
        display: FIELD_DISPLAY.DROPDOWN,
        // @ts-expect-error -- outside the HERO_VARIANT const the field names
        default: MOCK_UNDEFINED_VALUE,
      }),
      field.reference(MOCK_FIELD_NAME, {
        to: [MOCK_TYPE_NAME],
        // @ts-expect-error -- not a REFERENCE_FILTER
        filter: MOCK_UNDEFINED_VALUE,
      }),
      // @ts-expect-error -- not a RULE_LEVEL
      rule.required({ level: MOCK_UNDEFINED_VALUE }),
      // @ts-expect-error -- not a CONTENT_RULE
      rule.named(MOCK_UNDEFINED_VALUE),
      // @ts-expect-error -- a built-in rule has its own constructor
      rule.named(CONTENT_RULE.REQUIRED),
      // @ts-expect-error -- not a CONTENT_LOOKUP_RULE
      rule.lookup(MOCK_UNDEFINED_VALUE),
    ]).toBeArray();
  });
});

import { faker } from '@faker-js/faker';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';
import { mockFindContentType } from '@shinefold/config/testing/content-model/find-content-type';

import {
  CONTENT_LOOKUP_RULE,
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  RULE_LEVEL,
} from '@shinefold/config/constants';
import { mockUniqueSlugs } from '@shinefold/config/testing/unique-slugs';

import { listContentLookupRules } from './content-lookup-rules';

faker.seed(8518);

const MOCK_TYPE = mockUniqueSlugs([
  'HOLDER',
  'NESTED',
  'MEMBER',
  'EMBED',
  'PROSE',
  'RECURSIVE',
]);

const warning = { level: RULE_LEVEL.WARNING };

const MOCK_TYPES = [
  contentType({
    name: MOCK_TYPE.HOLDER,
    kind: CONTENT_TYPE_KIND.DOCUMENT,
    documentKind: DOCUMENT_KIND.SHARED,
    rules: [rule.lookup(CONTENT_LOOKUP_RULE.ONE_PER_LANGUAGE)],
    fields: [
      field.named(MOCK_TYPE.NESTED),
      field.array('members', { of: [field.named(MOCK_TYPE.MEMBER)] }),
      field.richText('body', { type: MOCK_TYPE.PROSE }),
      field.string('kind', {
        rules: [rule.lookup(CONTENT_LOOKUP_RULE.TERM_HAS_PAGE, warning)],
      }),
    ],
  }),
  contentType({
    name: MOCK_TYPE.NESTED,
    kind: CONTENT_TYPE_KIND.OBJECT,
    fields: [
      field.string('kind', {
        rules: [rule.lookup(CONTENT_LOOKUP_RULE.UNIQUE_LEGAL_PAGE_KIND)],
      }),
      field.named(MOCK_TYPE.RECURSIVE),
    ],
  }),
  contentType({
    name: MOCK_TYPE.MEMBER,
    kind: CONTENT_TYPE_KIND.OBJECT,
    fields: [
      field.reference('page', {
        to: [MOCK_TYPE.HOLDER],
        rules: [rule.lookup(CONTENT_LOOKUP_RULE.TERM_HAS_PAGE)],
      }),
    ],
  }),
  contentType({
    name: MOCK_TYPE.PROSE,
    kind: CONTENT_TYPE_KIND.RICH_TEXT,
    styles: [],
    lists: [],
    decorators: [],
    annotations: [],
    embeds: [MOCK_TYPE.EMBED],
  }),
  contentType({
    name: MOCK_TYPE.EMBED,
    kind: CONTENT_TYPE_KIND.OBJECT,
    rules: [rule.lookup(CONTENT_LOOKUP_RULE.PINNED_POST_TRANSLATED, warning)],
    fields: [],
  }),
  contentType({
    name: MOCK_TYPE.RECURSIVE,
    kind: CONTENT_TYPE_KIND.OBJECT,
    fields: [field.named(MOCK_TYPE.RECURSIVE), field.named(MOCK_TYPE.NESTED)],
  }),
];

const findMockType = mockFindContentType(MOCK_TYPES);

describe(listContentLookupRules, () => {
  it('lists each code it and its nested types name, once, at the strictest level', () => {
    expect(listContentLookupRules(MOCK_TYPE.HOLDER, findMockType)).toEqual([
      { lookup: CONTENT_LOOKUP_RULE.ONE_PER_LANGUAGE, level: RULE_LEVEL.ERROR },
      {
        lookup: CONTENT_LOOKUP_RULE.UNIQUE_LEGAL_PAGE_KIND,
        level: RULE_LEVEL.ERROR,
      },
      { lookup: CONTENT_LOOKUP_RULE.TERM_HAS_PAGE, level: RULE_LEVEL.ERROR },
      {
        lookup: CONTENT_LOOKUP_RULE.PINNED_POST_TRANSLATED,
        level: RULE_LEVEL.WARNING,
      },
    ]);
  });

  it('stops at a type it is already walking', () => {
    expect(listContentLookupRules(MOCK_TYPE.RECURSIVE, findMockType)).toEqual([
      {
        lookup: CONTENT_LOOKUP_RULE.UNIQUE_LEGAL_PAGE_KIND,
        level: RULE_LEVEL.ERROR,
      },
    ]);
  });

  it('lists nothing for an unknown type', () => {
    expect(listContentLookupRules(faker.lorem.slug(), findMockType)).toEqual(
      [],
    );
  });

  it('lists the landing page codes at the levels its description gives them', () => {
    expect(listContentLookupRules('page_landing')).toEqual([
      { lookup: CONTENT_LOOKUP_RULE.LANDING_PARENT, level: RULE_LEVEL.ERROR },
      {
        lookup: CONTENT_LOOKUP_RULE.LANDING_SLUG_UNIQUE_AMONG_SIBLINGS,
        level: RULE_LEVEL.ERROR,
      },
      {
        lookup: CONTENT_LOOKUP_RULE.TEMPLATE_MATCHES_DEFAULT_LANGUAGE,
        level: RULE_LEVEL.WARNING,
      },
      {
        lookup: CONTENT_LOOKUP_RULE.SETTING_MATCHES_DEFAULT_LANGUAGE,
        level: RULE_LEVEL.WARNING,
      },
    ]);
  });

  it('lists the five redirect codes', () => {
    expect(listContentLookupRules('redirect')).toEqual([
      {
        lookup: CONTENT_LOOKUP_RULE.REDIRECT_SOURCE_NOT_CHAINED,
        level: RULE_LEVEL.ERROR,
      },
      {
        lookup: CONTENT_LOOKUP_RULE.REDIRECT_SOURCE_NOT_SHADOWED,
        level: RULE_LEVEL.WARNING,
      },
      {
        lookup: CONTENT_LOOKUP_RULE.AUTOMATIC_REDIRECT_UNCHANGED,
        level: RULE_LEVEL.WARNING,
      },
      {
        lookup: CONTENT_LOOKUP_RULE.REDIRECT_DESTINATION_NOT_CHAINED,
        level: RULE_LEVEL.ERROR,
      },
      {
        lookup: CONTENT_LOOKUP_RULE.REDIRECT_DESTINATION_PUBLISHED,
        level: RULE_LEVEL.ERROR,
      },
    ]);
  });

  it('lists nothing for the person, which names no code', () => {
    expect(listContentLookupRules('person')).toEqual([]);
  });
});

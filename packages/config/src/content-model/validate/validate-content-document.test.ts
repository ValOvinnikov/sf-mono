import { faker } from '@faker-js/faker';
import {
  AI_SUGGESTED_FIELDS_FIELD,
  POST_AI_ASSIST_FIELDS,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  readObject,
  rule,
} from '@shinefold/config/content-model/format';
import { mockContentModelContext } from '@shinefold/config/testing/content-model/content-model-context';
import {
  mockContentKey,
  mockLocalizedEntry,
  mockReference,
  mockTextBlock,
} from '@shinefold/config/testing/content-model/content-value';
import { mockFindContentType } from '@shinefold/config/testing/content-model/find-content-type';
import { unique } from 'remeda';

import {
  AI_ASSIST_FIELD,
  CONTENT_LOOKUP_RULE,
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  LOCALE_ISO_CODES,
  MODULE_PACK,
  POST_PAGE_TYPE,
  RULE_LEVEL,
  RULE_MEASURE,
} from '@shinefold/config/constants';

import {
  validateContentDocument,
  validateContentValue,
} from './validate-content-document';

faker.seed(8368);

const { EN, NL } = LOCALE_ISO_CODES;
const { ERROR, WARNING } = RULE_LEVEL;

const MOCK_DOCUMENT_TYPE_NAME = faker.lorem.word();
const MOCK_ITEM_TYPE_NAME = `${MOCK_DOCUMENT_TYPE_NAME}Item`;
const MOCK_EMBED_TYPE_NAME = `${MOCK_DOCUMENT_TYPE_NAME}Embed`;
const MOCK_TEXT_TYPE_NAME = `${MOCK_DOCUMENT_TYPE_NAME}Text`;
const MOCK_UNDECLARED_TYPE_NAME = `${MOCK_DOCUMENT_TYPE_NAME}Undeclared`;
const MOCK_PHOTO_TYPE_NAME = `${MOCK_DOCUMENT_TYPE_NAME}Photo`;
const MOCK_TALLY_TYPE_NAME = `${MOCK_DOCUMENT_TYPE_NAME}Tally`;
const MOCK_BLOCK_LIMIT = 2;
const MOCK_TITLE_LIMIT = faker.number.int({ min: 4, max: 9 });
const MOCK_TITLE = faker.string.alpha(MOCK_TITLE_LIMIT);
const MOCK_ITEM_KEY = mockContentKey();
const MOCK_ENTRY_KEY = mockContentKey();
const MOCK_BLOCK_KEY = mockContentKey();
const MOCK_ASSET = mockReference();
const MOCK_HOTSPOT = { x: faker.number.float(), y: faker.number.float() };
const MOCK_NO_PARAMS = {};
const MOCK_MODULE_TYPE_NAME = 'module_pricing';

const MOCK_ITEM_TYPE = contentType({
  name: MOCK_ITEM_TYPE_NAME,
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: [field.string('label', { rules: [rule.required()] })],
});

const MOCK_EMBED_TYPE = contentType({
  name: MOCK_EMBED_TYPE_NAME,
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: [field.url('href', { rules: [rule.required()] })],
});

const MOCK_TEXT_SHAPE = {
  styles: [],
  lists: [],
  decorators: [],
  annotations: [],
  embeds: [MOCK_EMBED_TYPE_NAME],
};

const MOCK_TEXT_TYPE = contentType({
  name: MOCK_TEXT_TYPE_NAME,
  kind: CONTENT_TYPE_KIND.RICH_TEXT,
  ...MOCK_TEXT_SHAPE,
  maxBlocks: MOCK_BLOCK_LIMIT,
});

const MOCK_PHOTO_TYPE = contentType({
  name: MOCK_PHOTO_TYPE_NAME,
  kind: CONTENT_TYPE_KIND.OBJECT,
  isImage: true,
  fields: [field.string('alt')],
});

const MOCK_TALLY_TYPE = contentType({
  name: MOCK_TALLY_TYPE_NAME,
  kind: CONTENT_TYPE_KIND.OBJECT,
  rules: [
    rule.local(
      CONTENT_RULE.MAX_WORDS,
      ({ value }) => readObject(value).count !== 0,
    ),
  ],
  fields: [field.number('count')],
});

const MOCK_DOCUMENT_TYPE = contentType({
  name: MOCK_DOCUMENT_TYPE_NAME,
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  fields: [
    field.localized('title', field.string(), {
      rules: [
        rule.named(CONTENT_RULE.DEFAULT_LANGUAGE_FILLED),
        rule.maxLength(MOCK_TITLE_LIMIT, { level: WARNING }),
        rule.lookup(CONTENT_LOOKUP_RULE.ONE_PER_LANGUAGE),
      ],
    }),
    field.string('internalNote', { isHidden: true, rules: [rule.required()] }),
    field.image('picture', {
      rules: [rule.required()],
      fields: [
        field.localized('alt', field.string(), {
          rules: [rule.named(CONTENT_RULE.IMAGE_ALT_FILLED)],
        }),
      ],
    }),
    field.array('items', { of: [field.named(MOCK_ITEM_TYPE_NAME)] }),
    field.array('modules', {
      of: [field.named(MOCK_MODULE_TYPE_NAME)],
      rules: [
        rule.named(CONTENT_RULE.MODULES_ENTITLED, {}, { level: WARNING }),
      ],
    }),
    field.named(MOCK_ITEM_TYPE_NAME, { name: 'featured' }),
    field.richText('body', { type: MOCK_TEXT_TYPE_NAME }),
    field.richText('note', { of: MOCK_TEXT_SHAPE }),
    field.named(MOCK_PHOTO_TYPE_NAME, {
      name: 'photo',
      rules: [rule.required()],
    }),
    field.named(MOCK_TALLY_TYPE_NAME, { name: 'tally' }),
    field.number('rank', {
      rules: [rule.local(CONTENT_RULE.MAX_WORDS, ({ value }) => value !== 0)],
    }),
  ],
});

const findMockType = mockFindContentType([
  MOCK_PHOTO_TYPE,
  MOCK_TALLY_TYPE,
  MOCK_ITEM_TYPE,
  MOCK_EMBED_TYPE,
  MOCK_TEXT_TYPE,
  MOCK_DOCUMENT_TYPE,
]);

const mockValidDocument = () => ({
  _type: MOCK_DOCUMENT_TYPE_NAME,
  title: [mockLocalizedEntry(EN, MOCK_TITLE)],
  internalNote: MOCK_TITLE,
  picture: { asset: MOCK_ASSET, alt: [mockLocalizedEntry(EN, MOCK_TITLE)] },
  photo: { _type: MOCK_PHOTO_TYPE_NAME, asset: MOCK_ASSET },
});

const validate = (
  document: Record<string, unknown>,
  context = mockContentModelContext(),
) =>
  validateContentDocument(
    { ...mockValidDocument(), ...document },
    context,
    findMockType,
  );

describe(validateContentDocument, () => {
  it('finds nothing wrong with a document that meets its rules', () => {
    expect(validate({})).toEqual([]);
  });

  it.each([
    {
      case: 'an empty hidden field',
      document: { internalNote: '' },
      path: ['internalNote'],
    },
    {
      case: 'an image with alt text and a focal point but no asset',
      document: {
        picture: {
          hotspot: MOCK_HOTSPOT,
          alt: [mockLocalizedEntry(EN, MOCK_TITLE)],
        },
      },
      path: ['picture'],
    },
    {
      case: 'a named image type with alt text but no asset',
      document: { photo: { _type: MOCK_PHOTO_TYPE_NAME, alt: MOCK_TITLE } },
      path: ['photo'],
    },
  ])('reports $case as a required error at its path', ({ document, path }) => {
    expect(validate(document)).toEqual([
      {
        path,
        level: ERROR,
        code: CONTENT_RULE.REQUIRED,
        params: MOCK_NO_PARAMS,
      },
    ]);
  });

  it('reports a localized value too long in one language as a warning only', () => {
    const problems = validate({
      title: [
        mockLocalizedEntry(EN, MOCK_TITLE),
        mockLocalizedEntry(NL, `${MOCK_TITLE}${MOCK_TITLE}`),
      ],
    });

    expect(problems).toEqual([
      {
        path: ['title'],
        level: WARNING,
        code: CONTENT_RULE.MAX_LENGTH,
        params: { limit: MOCK_TITLE_LIMIT },
      },
    ]);
    expect(problems.filter(({ level }) => level === ERROR)).toEqual([]);
  });

  it('reports a nested problem at its full path', () => {
    expect(
      validate({
        items: [{ _type: MOCK_ITEM_TYPE_NAME, _key: MOCK_ITEM_KEY }],
        featured: { _type: MOCK_ITEM_TYPE_NAME },
        body: [
          mockTextBlock(MOCK_TITLE),
          { _type: MOCK_EMBED_TYPE_NAME, _key: MOCK_BLOCK_KEY },
        ],
        picture: {
          asset: MOCK_ASSET,
          alt: [{ ...mockLocalizedEntry(EN, ''), _key: MOCK_ENTRY_KEY }],
        },
      }).map(({ path }) => path),
    ).toEqual([
      ['picture', 'alt'],
      ['items', { _key: MOCK_ITEM_KEY }, 'label'],
      ['featured', 'label'],
      ['body', { _key: MOCK_BLOCK_KEY }, 'href'],
    ]);
  });

  it.each([
    {
      case: 'an array member',
      document: {
        items: [{ _type: MOCK_UNDECLARED_TYPE_NAME, _key: MOCK_ITEM_KEY }],
      },
      path: ['items', { _key: MOCK_ITEM_KEY }],
    },
    {
      case: 'a rich-text block',
      document: { body: [{ _type: MOCK_UNDECLARED_TYPE_NAME }] },
      path: ['body', 0],
    },
    {
      case: 'a block of rich text described on its field',
      document: { note: [{ _type: MOCK_UNDECLARED_TYPE_NAME }] },
      path: ['note', 0],
    },
  ])(
    'reports $case of a type its field does not declare',
    ({ document, path }) => {
      expect(validate(document)).toEqual([
        {
          path,
          level: ERROR,
          code: CONTENT_RULE.MEMBER_TYPE_DECLARED,
          params: { type: MOCK_UNDECLARED_TYPE_NAME },
        },
      ]);
    },
  );

  it('reports rich text with more blocks than its type allows', () => {
    expect(
      validate({
        body: Array.from({ length: MOCK_BLOCK_LIMIT + 1 }, () =>
          mockTextBlock(MOCK_TITLE),
        ),
      }),
    ).toEqual([
      {
        path: ['body'],
        level: ERROR,
        code: CONTENT_RULE.MAX,
        params: { limit: MOCK_BLOCK_LIMIT, measure: RULE_MEASURE.ITEMS },
      },
    ]);
  });

  it.each([
    {
      case: 'on a field',
      document: { rank: 0 },
      path: ['rank'],
    },
    {
      case: 'on a named type, run on its value',
      document: { tally: { _type: MOCK_TALLY_TYPE_NAME, count: 0 } },
      path: ['tally'],
    },
  ])('reports a local rule $case under its own code', ({ document, path }) => {
    expect(validate(document)).toEqual([
      {
        path,
        level: ERROR,
        code: CONTENT_RULE.MAX_WORDS,
        params: MOCK_NO_PARAMS,
      },
    ]);
  });

  it('answers tenant rules from the context it is given, in the same process', () => {
    const document = {
      title: [mockLocalizedEntry(NL, MOCK_TITLE)],
      modules: [{ _type: MOCK_MODULE_TYPE_NAME, _key: MOCK_ITEM_KEY }],
      picture: {
        asset: MOCK_ASSET,
        alt: [
          mockLocalizedEntry(EN, MOCK_TITLE),
          mockLocalizedEntry(NL, MOCK_TITLE),
        ],
      },
    };

    expect([
      validate(document).map(({ code }) => code),
      validate(
        document,
        mockContentModelContext({
          defaultLanguage: NL,
          entitledModulePacks: [MODULE_PACK.CORE, MODULE_PACK.GROWTH],
        }),
      ).map(({ code }) => code),
    ]).toEqual([
      [CONTENT_RULE.DEFAULT_LANGUAGE_FILLED, CONTENT_RULE.MODULES_ENTITLED],
      [],
    ]);
  });

  it.each([
    [[AI_ASSIST_FIELD.META_TITLE], []],
    [POST_AI_ASSIST_FIELDS, []],
    [[AI_ASSIST_FIELD.TAGS, AI_ASSIST_FIELD.TAGS], [CONTENT_RULE.UNIQUE]],
  ])('checks a post marking %j as suggested', (suggested, codes) => {
    const problems = validateContentDocument(
      { _type: POST_PAGE_TYPE, [AI_SUGGESTED_FIELDS_FIELD]: suggested },
      mockContentModelContext(),
    ).filter(({ path }) => path[0] === AI_SUGGESTED_FIELDS_FIELD);

    expect(unique(problems.map(({ code }) => code))).toEqual(codes);
  });

  it('refuses a document no content type describes', () => {
    expect(() =>
      validateContentDocument(
        { _type: MOCK_UNDECLARED_TYPE_NAME },
        mockContentModelContext(),
        findMockType,
      ),
    ).toThrow(MOCK_UNDECLARED_TYPE_NAME);
  });
});

describe(validateContentValue, () => {
  it.each([
    {
      case: 'a named object',
      typeName: MOCK_ITEM_TYPE_NAME,
      value: {},
      path: ['label'],
    },
    {
      case: 'rich text',
      typeName: MOCK_TEXT_TYPE_NAME,
      value: [{ _type: MOCK_EMBED_TYPE_NAME, _key: MOCK_BLOCK_KEY }],
      path: [{ _key: MOCK_BLOCK_KEY }, 'href'],
    },
  ])('checks a single value of $case', ({ typeName, value, path }) => {
    expect(
      validateContentValue(
        typeName,
        value,
        mockContentModelContext(),
        findMockType,
      ),
    ).toEqual([
      {
        path,
        level: ERROR,
        code: CONTENT_RULE.REQUIRED,
        params: MOCK_NO_PARAMS,
      },
    ]);
  });
});

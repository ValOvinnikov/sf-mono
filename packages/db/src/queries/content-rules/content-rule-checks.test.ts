import {
  buildStarterDocuments,
  type TStarterSiteType,
} from '@shinefold/config';
import {
  CONTENT_LOOKUP_RULE,
  LEGAL_PAGE_KIND,
  POST_SOURCE,
  SITE_TYPE,
} from '@shinefold/config/constants';
import { TAXONOMY_INDEXES } from '@shinefold/config/content-model/fields';
import type { TContentDocument } from '@shinefold/config/types';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import { insertTestContentDocument } from '@shinefold/db/testing/content-documents/fixtures';
import {
  mockRuleDocument,
  insertTestPublishedDocuments,
  MOCK_DEFAULT_LANGUAGE,
  MOCK_DESTINATION_PATH,
  MOCK_OTHER_LANGUAGE,
  MOCK_SLUG,
  MOCK_SOURCE_PATH,
  MOCK_TEMPLATE_ID,
  MOCK_TERM_ID,
  mockRedirect,
  mockReference,
  mockSlug,
} from '@shinefold/db/testing/content-rules/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { failNextDatabaseCall } from '@shinefold/db/testing/query-test-db';

import { contentRuleCheckByCode } from './content-rule-checks';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentDocumentTestDb();

type TCheckedCode = keyof typeof contentRuleCheckByCode;

function runCheck(code: TCheckedCode, document: TContentDocument) {
  return contentRuleCheckByCode[code](
    tenant().id,
    document,
    MOCK_DEFAULT_LANGUAGE,
    [MOCK_DEFAULT_LANGUAGE],
  );
}

function buildClashPair(type: string, fields: Partial<TContentDocument>) {
  return {
    document: mockRuleDocument(type, {
      language: MOCK_DEFAULT_LANGUAGE,
      ...fields,
    }),
    clash: mockRuleDocument(type, {
      language: MOCK_DEFAULT_LANGUAGE,
      ...fields,
    }),
  };
}

const DRAFT_CLASH_CASES = [
  [CONTENT_LOOKUP_RULE.ONE_PER_LANGUAGE, buildClashPair('page_home', {})],
  [
    CONTENT_LOOKUP_RULE.SLUG_UNIQUE_IN_LANGUAGE,
    buildClashPair('page_post', { slug: mockSlug(MOCK_SLUG) }),
  ],
  [
    CONTENT_LOOKUP_RULE.LANDING_SLUG_UNIQUE_AMONG_SIBLINGS,
    buildClashPair('page_landing', { slug: mockSlug(MOCK_SLUG) }),
  ],
  [
    CONTENT_LOOKUP_RULE.UNIQUE_TAXONOMY_REFERENCE,
    buildClashPair('page_topic', { topic: mockReference(MOCK_TERM_ID) }),
  ],
  [
    CONTENT_LOOKUP_RULE.REDIRECT_SOURCE_NOT_CHAINED,
    buildClashPair('redirect', {
      source: MOCK_SOURCE_PATH,
      destination: MOCK_DESTINATION_PATH,
    }),
  ],
] as const;

const PUBLISHED_CLASH_CASE = [
  CONTENT_LOOKUP_RULE.UNIQUE_LEGAL_PAGE_KIND,
  buildClashPair('page_legalDocument', { kind: LEGAL_PAGE_KIND.TERMS }),
] as const;

const CLASH_CASES = [...DRAFT_CLASH_CASES, PUBLISHED_CLASH_CASE];

const FAILURE_CASES: readonly [TCheckedCode, TContentDocument][] = [
  ...CLASH_CASES.map(
    ([code, { document }]): [TCheckedCode, TContentDocument] => [
      code,
      document,
    ],
  ),
  [
    CONTENT_LOOKUP_RULE.LANDING_PARENT,
    mockRuleDocument('page_landing', {
      parent: mockReference(MOCK_TERM_ID),
    }),
  ],
  [
    CONTENT_LOOKUP_RULE.SETTING_MATCHES_DEFAULT_LANGUAGE,
    mockRuleDocument('page_landing', { language: MOCK_OTHER_LANGUAGE }),
  ],
  [
    CONTENT_LOOKUP_RULE.TEMPLATE_MATCHES_DEFAULT_LANGUAGE,
    mockRuleDocument('page_landing', {
      language: MOCK_OTHER_LANGUAGE,
      template: mockReference(MOCK_TEMPLATE_ID),
    }),
  ],
  [CONTENT_LOOKUP_RULE.TERM_HAS_PAGE, mockRuleDocument('blog_topic')],
  [CONTENT_LOOKUP_RULE.REDIRECT_DESTINATION_NOT_CHAINED, mockRedirect()],
  [CONTENT_LOOKUP_RULE.REDIRECT_DESTINATION_PUBLISHED, mockRedirect()],
  [CONTENT_LOOKUP_RULE.REDIRECT_SOURCE_NOT_SHADOWED, mockRedirect()],
  [
    CONTENT_LOOKUP_RULE.AUTOMATIC_REDIRECT_UNCHANGED,
    mockRedirect({ isAutomatic: true }),
  ],
  [
    CONTENT_LOOKUP_RULE.NEWEST_FEATURED_HAS_CANDIDATE,
    mockRuleDocument('module_heroBlog', {
      postSource: POST_SOURCE.NEWEST_FEATURED,
    }),
  ],
  [
    CONTENT_LOOKUP_RULE.PINNED_POST_TRANSLATED,
    mockRuleDocument('module_heroBlog', {
      postSource: POST_SOURCE.PINNED,
      post: mockReference(MOCK_TERM_ID),
    }),
  ],
  [
    CONTENT_LOOKUP_RULE.TAXONOMY_LIST_MATCHES_KIND,
    mockRuleDocument('page_topicIndex', {
      taxonomyList: mockReference(MOCK_TERM_ID),
    }),
  ],
];

const REDIRECT_TYPES = ['redirect'];
const POST_SOURCE_MODULE_TYPES = ['module_heroBlog', 'module_postFeatured'];

const STARTER_TYPES_BY_CODE: Readonly<Record<TCheckedCode, readonly string[]>> =
  {
    [CONTENT_LOOKUP_RULE.ONE_PER_LANGUAGE]: [
      'page_home',
      'page_cookieStatement',
      'page_postIndex',
      'page_legalIndex',
      'page_privacyIndex',
      'page_topicIndex',
      'page_tagIndex',
    ],
    [CONTENT_LOOKUP_RULE.SLUG_UNIQUE_IN_LANGUAGE]: [
      'page_post',
      'page_topic',
      'page_tag',
      'page_legalDocument',
      'page_privacyDocument',
    ],
    [CONTENT_LOOKUP_RULE.LANDING_SLUG_UNIQUE_AMONG_SIBLINGS]: ['page_landing'],
    [CONTENT_LOOKUP_RULE.LANDING_PARENT]: ['page_landing'],
    [CONTENT_LOOKUP_RULE.SETTING_MATCHES_DEFAULT_LANGUAGE]: ['page_landing'],
    [CONTENT_LOOKUP_RULE.TEMPLATE_MATCHES_DEFAULT_LANGUAGE]: [
      'page_home',
      'page_landing',
      'page_postIndex',
      'page_topic',
      'page_tag',
      'page_topicIndex',
      'page_tagIndex',
      'page_legalIndex',
      'page_privacyIndex',
    ],
    [CONTENT_LOOKUP_RULE.UNIQUE_LEGAL_PAGE_KIND]: [
      'page_legalDocument',
      'page_privacyDocument',
    ],
    [CONTENT_LOOKUP_RULE.UNIQUE_TAXONOMY_REFERENCE]: ['page_topic', 'page_tag'],
    [CONTENT_LOOKUP_RULE.TERM_HAS_PAGE]: ['blog_topic', 'blog_tag'],
    [CONTENT_LOOKUP_RULE.REDIRECT_SOURCE_NOT_CHAINED]: REDIRECT_TYPES,
    [CONTENT_LOOKUP_RULE.REDIRECT_DESTINATION_NOT_CHAINED]: REDIRECT_TYPES,
    [CONTENT_LOOKUP_RULE.REDIRECT_DESTINATION_PUBLISHED]: REDIRECT_TYPES,
    [CONTENT_LOOKUP_RULE.REDIRECT_SOURCE_NOT_SHADOWED]: REDIRECT_TYPES,
    [CONTENT_LOOKUP_RULE.AUTOMATIC_REDIRECT_UNCHANGED]: REDIRECT_TYPES,
    [CONTENT_LOOKUP_RULE.NEWEST_FEATURED_HAS_CANDIDATE]:
      POST_SOURCE_MODULE_TYPES,
    [CONTENT_LOOKUP_RULE.PINNED_POST_TRANSLATED]: ['module_heroBlog'],
    [CONTENT_LOOKUP_RULE.TAXONOMY_LIST_MATCHES_KIND]: TAXONOMY_INDEXES.map(
      ({ type }) => type,
    ),
  };

const STARTER_SITE_TYPES: readonly TStarterSiteType[] =
  Object.values(SITE_TYPE);

describe('contentRuleCheckByCode', () => {
  it.each(CLASH_CASES)(
    '%s reports a clashing document',
    async (code, { document, clash }) => {
      await insertTestPublishedDocuments(tenant().id, [clash]);

      expect(await runCheck(code, document)).toEqual([
        expect.objectContaining({ code }),
      ]);
    },
  );

  it.each(CLASH_CASES)(
    '%s ignores a clashing document of another tenant',
    async (code, { document, clash }) => {
      const { id: otherTenantId } = await insertTestTenant(db());
      await insertTestPublishedDocuments(otherTenantId, [clash]);

      expect(await runCheck(code, document)).toEqual([]);
    },
  );

  it.each(CLASH_CASES)(
    '%s never reports a document against its own copies',
    async (code, { document }) => {
      await insertTestContentDocument(db(), tenant().id, {
        draft: document,
        published: document,
      });

      expect(await runCheck(code, document)).toEqual([]);
    },
  );

  it.each(DRAFT_CLASH_CASES)(
    '%s compares against the draft copy where one exists',
    async (code, { document, clash }) => {
      await insertTestContentDocument(db(), tenant().id, {
        draft: clash,
        published: { ...clash, language: MOCK_OTHER_LANGUAGE },
      });

      expect(await runCheck(code, document)).toEqual([
        expect.objectContaining({ code }),
      ]);
    },
  );

  it.each(FAILURE_CASES)(
    '%s throws a database failure to the caller',
    async (code, document) => {
      const error = failNextDatabaseCall();

      await expect(runCheck(code, document)).rejects.toThrow(error);
    },
  );

  it.each(STARTER_SITE_TYPES)(
    'passes the starter content of a %s site',
    async (siteType) => {
      const documents = buildStarterDocuments({
        siteType,
        siteName: siteType,
        locale: MOCK_DEFAULT_LANGUAGE,
        publishedAt: new Date(0).toISOString(),
      });
      await insertTestPublishedDocuments(tenant().id, documents);

      const problems = await Promise.all(
        Object.values(CONTENT_LOOKUP_RULE).flatMap((code) =>
          documents
            .filter(({ _type }) => STARTER_TYPES_BY_CODE[code].includes(_type))
            .map((document) => runCheck(code, document)),
        ),
      );

      expect(problems.flat()).toEqual([]);
    },
  );
});

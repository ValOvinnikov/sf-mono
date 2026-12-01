import {
  buildStarterDocuments,
  type TStarterSiteType,
} from '@shinefold/config';
import {
  CONTENT_LOOKUP_RULE,
  LEGAL_PAGE_KIND,
  SITE_TYPE,
} from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { insertTestContentDocument } from '@shinefold/db/testing/content-documents/fixtures';
import {
  buildTestRuleDocument,
  failNextDatabaseCall,
  insertTestPublishedDocuments,
  MOCK_DEFAULT_LANGUAGE,
  MOCK_OTHER_LANGUAGE,
  MOCK_SLUG,
  MOCK_TEMPLATE_ID,
  MOCK_TERM_ID,
  toTestReference,
  toTestSlug,
} from '@shinefold/db/testing/content-rules/fixtures';
import { useContentRuleTestDb } from '@shinefold/db/testing/content-rules/rule-test-setup';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';

import { contentRuleCheckByCode } from './content-rule-checks';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentRuleTestDb();

type TCheckedCode = keyof typeof contentRuleCheckByCode;

function runCheck(code: TCheckedCode, document: TContentDocument) {
  return contentRuleCheckByCode[code](
    tenant().id,
    document,
    MOCK_DEFAULT_LANGUAGE,
  );
}

function buildClashPair(type: string, fields: Partial<TContentDocument>) {
  return {
    document: buildTestRuleDocument(type, {
      language: MOCK_DEFAULT_LANGUAGE,
      ...fields,
    }),
    clash: buildTestRuleDocument(type, {
      language: MOCK_DEFAULT_LANGUAGE,
      ...fields,
    }),
  };
}

const DRAFT_CLASH_CASES = [
  [CONTENT_LOOKUP_RULE.ONE_PER_LANGUAGE, buildClashPair('page_home', {})],
  [
    CONTENT_LOOKUP_RULE.SLUG_UNIQUE_IN_LANGUAGE,
    buildClashPair('page_post', { slug: toTestSlug(MOCK_SLUG) }),
  ],
  [
    CONTENT_LOOKUP_RULE.LANDING_SLUG_UNIQUE_AMONG_SIBLINGS,
    buildClashPair('page_landing', { slug: toTestSlug(MOCK_SLUG) }),
  ],
  [
    CONTENT_LOOKUP_RULE.UNIQUE_TAXONOMY_REFERENCE,
    buildClashPair('page_topic', { topic: toTestReference(MOCK_TERM_ID) }),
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
    buildTestRuleDocument('page_landing', {
      parent: toTestReference(MOCK_TERM_ID),
    }),
  ],
  [
    CONTENT_LOOKUP_RULE.SETTING_MATCHES_DEFAULT_LANGUAGE,
    buildTestRuleDocument('page_landing', { language: MOCK_OTHER_LANGUAGE }),
  ],
  [
    CONTENT_LOOKUP_RULE.TEMPLATE_MATCHES_DEFAULT_LANGUAGE,
    buildTestRuleDocument('page_landing', {
      language: MOCK_OTHER_LANGUAGE,
      template: toTestReference(MOCK_TEMPLATE_ID),
    }),
  ],
  [CONTENT_LOOKUP_RULE.TERM_HAS_PAGE, buildTestRuleDocument('blog_topic')],
];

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
        Object.values(CONTENT_LOOKUP_RULE)
          .filter((code): code is TCheckedCode => code in STARTER_TYPES_BY_CODE)
          .flatMap((code) =>
            documents
              .filter(({ _type }) =>
                STARTER_TYPES_BY_CODE[code].includes(_type),
              )
              .map((document) => runCheck(code, document)),
          ),
      );

      expect(problems.flat()).toEqual([]);
    },
  );
});

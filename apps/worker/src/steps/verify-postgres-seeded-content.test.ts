import { faker } from '@faker-js/faker';
import {
  SEO_META_TITLE_MAX_LENGTH,
  type TStarterSiteType,
} from '@shinefold/config';
import {
  PORTABLE_TEXT_BLOCK_TYPE,
  SITE_TYPE,
} from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { CONTENT_COPY } from '@shinefold/db/constants';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { MOCK_NOW } from '@worker/testing/clock/frozen-clock';
import { MOCK_PROVISION_ENV } from '@worker/testing/provision-env/fake-provision-env';
import { starterDocumentsFor } from '@worker/testing/starter-content/fixtures';
import {
  MOCK_TENANT_DOMAIN,
  mockTenant,
} from '@worker/testing/tenant/fixtures';
import type { TVerifyPostgresSeededContentDeps } from '@worker/utils/step-deps/step-deps';

import { verifyPostgresSeededContent } from './verify-postgres-seeded-content';

faker.seed(8381);

const MOCK_MISSING_DOCUMENT_ID = faker.string.uuid();
const MOCK_OTHER_DOMAIN = faker.internet.domainName();
const { vercelToken, vercelTeamId, vercelWebProjectId } = MOCK_PROVISION_ENV;

const tenant: TTenant = mockTenant();

function entryOf(document: TContentDocument) {
  return { document, revision: 1, createdAt: MOCK_NOW, updatedAt: MOCK_NOW };
}

function storeDeps(
  documents: TContentDocument[],
  domains = [{ name: MOCK_TENANT_DOMAIN }],
): TVerifyPostgresSeededContentDeps {
  return {
    listDocuments: vi.fn(async (_tenantId, _copy, type) =>
      documents.filter(({ _type }) => _type === type).map(entryOf),
    ),
    getDocument: vi.fn(async (_tenantId, id) => {
      const document = documents.find(({ _id }) => _id === id);

      return document && entryOf(document);
    }),
    listDomains: vi.fn().mockResolvedValue(domains),
  };
}

function starterDocuments(
  siteType: TStarterSiteType = SITE_TYPE.BLOG,
): TContentDocument[] {
  return starterDocumentsFor(siteType, tenant);
}

function withDocumentOfType(
  type: string,
  update: (document: TContentDocument) => TContentDocument,
): TContentDocument[] {
  return starterDocuments().map((document) =>
    document._type === type ? update(document) : document,
  );
}

function verify(deps: TVerifyPostgresSeededContentDeps) {
  return verifyPostgresSeededContent(tenant, MOCK_PROVISION_ENV, deps);
}

describe(verifyPostgresSeededContent, () => {
  it.each(Object.values(SITE_TYPE))(
    'passes for a tenant seeded with the %s starter content',
    async (siteType) => {
      await expect(
        verify(storeDeps(starterDocuments(siteType))),
      ).resolves.toBeUndefined();
    },
  );

  it('reads only published copies and checks the domain on the shared web project', async () => {
    const deps = storeDeps(starterDocuments());

    await verify(deps);

    const listedCopies = vi
      .mocked(deps.listDocuments)
      .mock.calls.map(([, copy]) => copy);
    const fetchedCopies = vi
      .mocked(deps.getDocument)
      .mock.calls.map(([, , copy]) => copy);
    expect(new Set([...listedCopies, ...fetchedCopies])).toEqual(
      new Set([CONTENT_COPY.PUBLISHED]),
    );
    expect(deps.listDomains).toHaveBeenCalledWith({
      token: vercelToken,
      teamId: vercelTeamId,
      projectId: vercelWebProjectId,
    });
  });

  it.each(['settings_site', 'settings_navigation', 'settings_footer'])(
    'fails naming %s when it is missing',
    async (type) => {
      const documents = starterDocuments().filter(
        ({ _type }) => _type !== type,
      );

      await expect(verify(storeDeps(documents))).rejects.toThrow(
        `missing required starter document(s): ${type}`,
      );
    },
  );

  it('fails when a navigation item links to no published document', async () => {
    const documents = withDocumentOfType('settings_navigation', (document) => ({
      ...document,
      items: [
        {
          _key: faker.string.alphanumeric(8),
          _type: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
          link: { _type: 'reference', _ref: MOCK_MISSING_DOCUMENT_ID },
        },
        {
          _key: faker.string.alphanumeric(8),
          _type: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
        },
      ],
    }));

    await expect(verify(storeDeps(documents))).rejects.toThrow(
      '"settings_navigation" has 2 item(s) with no resolvable "link" reference',
    );
  });

  it.each([
    [
      'there is no home page',
      starterDocuments().filter(({ _type }) => _type !== 'page_home'),
      /has no "page_home" document/,
    ],
    [
      'the home page has no heading',
      withDocumentOfType('page_home', (document) => ({
        ...document,
        headingBlock: undefined,
      })),
      /missing a non-empty headingBlock\.heading/,
    ],
    [
      'the home page has no SEO title',
      withDocumentOfType('page_home', (document) => ({
        ...document,
        seo: undefined,
      })),
      /missing a non-empty seo\.metaTitle/,
    ],
    [
      'the home page title is over the length limit',
      withDocumentOfType('page_home', (document) => ({
        ...document,
        seo: { metaTitle: 'x'.repeat(SEO_META_TITLE_MAX_LENGTH + 1) },
      })),
      `has a seo.metaTitle of ${SEO_META_TITLE_MAX_LENGTH + 1} characters`,
    ],
  ])('fails when %s', async (_label, documents, expected) => {
    await expect(verify(storeDeps(documents))).rejects.toThrow(expected);
  });

  it('fails naming the domain when it is not on the shared web project', async () => {
    const deps = storeDeps(starterDocuments(), [{ name: MOCK_OTHER_DOMAIN }]);

    await expect(verify(deps)).rejects.toThrow(
      `domain "${MOCK_TENANT_DOMAIN}" is not mapped on the shared Vercel project`,
    );
  });
});

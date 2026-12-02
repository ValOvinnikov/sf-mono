import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { readReferenceId } from '@shinefold/db/queries/content-rules/document-fields';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { isPlainObject, isString } from '@shinefold/utils/primitives';
import { toPublishedId } from '@shinefold/utils/sanity-document-id';
import type { TProvisionEnv } from '@worker/utils/provision-env/provision-env';
import {
  assertHomePageRenderable,
  assertNavigationLinksResolve,
  assertRequiredSingletons,
  assertTenantDomainMapped,
  REQUIRED_SINGLETON_TYPES,
} from '@worker/utils/seeded-content-checks/seeded-content-checks';
import type { TVerifyPostgresSeededContentDeps } from '@worker/utils/step-deps/step-deps';

function readStringField(value: unknown, key: string): TMaybeUndefined<string> {
  const field = isPlainObject(value) ? value[key] : undefined;

  return isString(field) ? field : undefined;
}

function readNavigationLinkIds(
  navigation: TMaybeUndefined<TContentDocument>,
): TMaybeUndefined<string>[] {
  const items = navigation?.['items'];

  return Array.isArray(items)
    ? items.map((item: unknown) =>
        readReferenceId(isPlainObject(item) ? item['link'] : undefined),
      )
    : [];
}

export async function verifyPostgresSeededContent(
  tenant: TTenant,
  env: TProvisionEnv,
  deps: TVerifyPostgresSeededContentDeps,
): Promise<void> {
  const { id: tenantId } = tenant;

  const [settingsSite, navigation, footer] = await Promise.all(
    REQUIRED_SINGLETON_TYPES.map(async (type) => {
      const [entry] = await deps.listDocuments(
        tenantId,
        CONTENT_COPY.PUBLISHED,
        type,
      );

      return entry?.document;
    }),
  );

  assertRequiredSingletons(
    tenantId,
    [settingsSite, navigation, footer].flatMap((document) =>
      document ? [document._type] : [],
    ),
  );

  const linkResolutions = await Promise.all(
    readNavigationLinkIds(navigation).map(async (linkId) =>
      linkId
        ? Boolean(
            await deps.getDocument(
              tenantId,
              toPublishedId(linkId),
              CONTENT_COPY.PUBLISHED,
            ),
          )
        : false,
    ),
  );

  assertNavigationLinksResolve(
    tenantId,
    linkResolutions.filter((resolved) => !resolved).length,
  );

  const [homePage] = await deps.listDocuments(
    tenantId,
    CONTENT_COPY.PUBLISHED,
    'page_home',
  );

  assertHomePageRenderable(
    tenantId,
    homePage
      ? {
          heading: readStringField(
            homePage.document['headingBlock'],
            'heading',
          ),
          metaTitle: readStringField(homePage.document['seo'], 'metaTitle'),
        }
      : null,
  );

  assertTenantDomainMapped(
    tenant,
    await deps.listDomains({
      token: env.vercelToken,
      teamId: env.vercelTeamId,
      projectId: env.vercelWebProjectId,
    }),
  );
}

import {
  SEO_META_TITLE_MAX_LENGTH,
  SEO_META_TITLE_MIN_LENGTH,
  type TMaybeNull,
  type TNullable,
} from '@shinefold/config';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { hasLength } from '@shinefold/utils/primitives';
import type { TVercelDomain } from '@worker/utils/vercel-client/vercel-client';

export const REQUIRED_SINGLETON_TYPES = [
  'settings_site',
  'settings_navigation',
  'settings_footer',
] as const;

export type THomePageCheckFields = TMaybeNull<{
  heading: TNullable<string>;
  metaTitle: TNullable<string>;
}>;

function seededContentError(tenantId: TTenant['id'], problem: string): Error {
  return new Error(`verifyTenantSeededContent: tenant "${tenantId}"${problem}`);
}

export function assertRequiredSingletons(
  tenantId: TTenant['id'],
  foundTypes: readonly string[],
): void {
  const missingTypes = REQUIRED_SINGLETON_TYPES.filter(
    (type) => !foundTypes.includes(type),
  );

  if (hasLength(missingTypes)) {
    throw seededContentError(
      tenantId,
      `'s content is missing required starter document(s): ${missingTypes.join(', ')}.`,
    );
  }
}

export function assertNavigationLinksResolve(
  tenantId: TTenant['id'],
  unresolvedCount: number,
): void {
  if (unresolvedCount > 0) {
    throw seededContentError(
      tenantId,
      `'s "settings_navigation" has ${unresolvedCount} item(s) with no resolvable "link" reference — re-run the "Seed content" step.`,
    );
  }
}

export function assertHomePageRenderable(
  tenantId: TTenant['id'],
  homePage: THomePageCheckFields,
): void {
  if (!homePage) {
    throw seededContentError(
      tenantId,
      `'s content has no "page_home" document — re-run the "Seed content" step.`,
    );
  }

  const { heading, metaTitle } = homePage;

  if (!heading) {
    throw seededContentError(
      tenantId,
      `'s "page_home" is missing a non-empty headingBlock.heading, which the home page's render query requires — re-run the "Seed content" step.`,
    );
  }

  if (!metaTitle) {
    throw seededContentError(
      tenantId,
      `'s "page_home" is missing a non-empty seo.metaTitle, which the home page's render query requires — re-run the "Seed content" step.`,
    );
  }

  const { length } = metaTitle;
  if (
    length < SEO_META_TITLE_MIN_LENGTH ||
    length > SEO_META_TITLE_MAX_LENGTH
  ) {
    throw seededContentError(
      tenantId,
      `'s "page_home" has a seo.metaTitle of ${length} characters, outside the ${SEO_META_TITLE_MIN_LENGTH}-${SEO_META_TITLE_MAX_LENGTH} bound the SEO schema requires — re-run the "Seed content" step.`,
    );
  }
}

export function assertTenantDomainMapped(
  tenant: Pick<TTenant, 'id' | 'primaryDomain'>,
  domains: readonly TVercelDomain[],
): void {
  if (!domains.some((domain) => domain.name === tenant.primaryDomain)) {
    throw seededContentError(
      tenant.id,
      `'s domain "${tenant.primaryDomain}" is not mapped on the shared Vercel project.`,
    );
  }
}

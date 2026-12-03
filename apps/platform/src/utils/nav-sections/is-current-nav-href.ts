import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { contentSectionsBase } from '@platform/utils/content-crumbs/content-crumbs';
import { adminRoutes, STUDIO_SEGMENT } from '@platform/utils/routes/routes';
import { isUndefined } from '@shinefold/utils/primitives';

const isAddTenantUnderTenants = (href: string, pathname: string) =>
  pathname === adminRoutes.newTenant() && href === adminRoutes.tenants();

const isInsideStudio = (href: string, pathname: string) =>
  href.endsWith(`/${STUDIO_SEGMENT}`) && pathname.startsWith(`${href}/`);

const isInsideContent = (href: string, pathname: string) => {
  const base = contentSectionsBase(href);

  return (
    !isUndefined(base) &&
    pathname.startsWith(base) &&
    !pathname.startsWith(`${base}${CONTENT_SECTION.MEDIA}`)
  );
};

export const isCurrentNavHref = (href: string, pathname: string) =>
  pathname === href ||
  isAddTenantUnderTenants(href, pathname) ||
  isInsideStudio(href, pathname) ||
  isInsideContent(href, pathname);

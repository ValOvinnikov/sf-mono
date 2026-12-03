import { CONTENT_SEGMENT } from '@platform/constants/content-editor';
import { CONTENT_NAV_SECTIONS } from '@platform/constants/content-nav';
import {
  contentNavSectionAt,
  contentSectionsBase,
} from '@platform/utils/content-crumbs/content-crumbs';
import { adminRoutes, STUDIO_SEGMENT } from '@platform/utils/routes/routes';
import { isUndefined } from '@shinefold/utils/primitives';

const isAddTenantUnderTenants = (href: string, pathname: string) =>
  pathname === adminRoutes.newTenant() && href === adminRoutes.tenants();

const isInsideStudio = (href: string, pathname: string) =>
  href.endsWith(`/${STUDIO_SEGMENT}`) && pathname.startsWith(`${href}/`);

const isUnderNavSection = (href: string, pathname: string) =>
  CONTENT_NAV_SECTIONS.some(({ section }) =>
    href.endsWith(`/${CONTENT_SEGMENT}/${section}`),
  ) && pathname.startsWith(`${href}/`);

const isInsideContent = (href: string, pathname: string) => {
  const base = contentSectionsBase(href);

  return (
    !isUndefined(base) &&
    pathname.startsWith(base) &&
    isUndefined(contentNavSectionAt(base, pathname))
  );
};

export const isCurrentNavHref = (href: string, pathname: string) =>
  pathname === href ||
  isAddTenantUnderTenants(href, pathname) ||
  isInsideStudio(href, pathname) ||
  isUnderNavSection(href, pathname) ||
  isInsideContent(href, pathname);

'use client';

import {
  Breadcrumbs,
  type TBreadcrumbItem,
} from '@platform/components/shared/breadcrumbs';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { useDocumentCrumb } from '@platform/context/document-crumb-provider';
import { usePathname } from '@platform/i18n/navigation';
import { contentCrumbs } from '@platform/utils/content-crumbs/content-crumbs';
import { dashboardNavSections } from '@platform/utils/dashboard-nav-sections/dashboard-nav-sections';
import { navLabelForPathname } from '@platform/utils/nav-sections/nav-sections';
import { EVERY_PLAN_PAGE } from '@platform/utils/plan-page-access/plan-page-access';
import { adminRoutes } from '@platform/utils/routes/routes';
import { useContentLanguageTagParam } from '@platform/utils/use-content-language-tag-param/use-content-language-tag-param';
import { useTranslations } from 'next-intl';

/** Never names the tenant: this tree exists so an owner never sees that the platform is multi-tenant. */
export const DashboardBreadcrumb = () => {
  const pathname = usePathname();
  const t = useTranslations('navSections');
  const tTopbar = useTranslations('topbar');
  const tContent = useTranslations('contentEditor');
  const document = useDocumentCrumb();
  const languageTag = useContentLanguageTagParam();

  const homeHref = adminRoutes.dashboard();
  const home: TBreadcrumbItem = { label: t('dashboardLabel') };

  if (pathname === homeHref) {
    return (
      <Breadcrumbs items={[home]} ariaLabel={tTopbar('breadcrumbAriaLabel')} />
    );
  }

  const leafLabel = navLabelForPathname(
    dashboardNavSections(t, EVERY_PLAN_PAGE, { hasStudio: true }),
    pathname,
  );
  const trail = contentCrumbs({
    pathname,
    moreHref: adminRoutes.dashboardContent(CONTENT_SECTION.MORE),
    document,
    languageTag,
    tNavSections: t,
    tContentEditor: tContent,
  });

  const items: TBreadcrumbItem[] = [
    { ...home, href: homeHref },
    ...(trail ?? (leafLabel ? [{ label: leafLabel }] : [])),
  ];

  return (
    <Breadcrumbs items={items} ariaLabel={tTopbar('breadcrumbAriaLabel')} />
  );
};

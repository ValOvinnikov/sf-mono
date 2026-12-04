'use client';

import {
  Breadcrumbs,
  type TBreadcrumbItem,
} from '@platform/components/shared/breadcrumbs';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { useDocumentCrumb } from '@platform/context/document-crumb-provider';
import { usePathname } from '@platform/i18n/navigation';
import { contentCrumbs } from '@platform/utils/content-crumbs/content-crumbs';
import {
  navLabelForPathname,
  tenantNavSections,
} from '@platform/utils/nav-sections/nav-sections';
import { EVERY_PLAN_PAGE } from '@platform/utils/plan-page-access/plan-page-access';
import { adminRoutes } from '@platform/utils/routes/routes';
import { useContentLanguageTagParam } from '@platform/utils/use-content-language-tag-param/use-content-language-tag-param';
import { useTranslations } from 'next-intl';

export type TTenantBreadcrumbProps = {
  tenantId: string;
  tenantName: string;
};

export const TenantBreadcrumb = ({
  tenantId,
  tenantName,
}: TTenantBreadcrumbProps) => {
  const pathname = usePathname();
  const t = useTranslations('navSections');
  const tTopbar = useTranslations('topbar');
  const tContent = useTranslations('contentEditor');
  const document = useDocumentCrumb();
  const languageTag = useContentLanguageTagParam();

  const isOverview = pathname === adminRoutes.tenantOverview(tenantId);
  const trail = contentCrumbs({
    pathname,
    moreHref: adminRoutes.tenantContent(tenantId, CONTENT_SECTION.MORE),
    document,
    languageTag,
    tNavSections: t,
    tContentEditor: tContent,
  });
  const leafLabel = isOverview
    ? undefined
    : navLabelForPathname(
        tenantNavSections(t, tenantId, tenantName, {
          ...EVERY_PLAN_PAGE,
          hasStudio: true,
        }),
        pathname,
      );

  const items: TBreadcrumbItem[] = [
    { label: t('platformLabel') },
    { label: t('tenants'), href: adminRoutes.tenants() },
    {
      label: tenantName,
      href: adminRoutes.tenantOverview(tenantId),
      isShrinkable: true,
    },
    ...(trail ?? (leafLabel ? [{ label: leafLabel }] : [])),
  ];

  return (
    <Breadcrumbs items={items} ariaLabel={tTopbar('breadcrumbAriaLabel')} />
  );
};

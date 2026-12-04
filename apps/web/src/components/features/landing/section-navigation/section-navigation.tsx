import { routes, type IWithClassName } from '@shinefold/config';
import type { TLandingSectionNavigation } from '@shinefold/service';
import { SidebarNav } from '@web/components/shared/sidebar-nav';
import { toSectionNavigationGroups } from '@web/utils/to-section-navigation-groups';
import { useTranslations } from 'next-intl';

interface ISectionNavigationProps extends IWithClassName {
  sectionNavigation: TLandingSectionNavigation;
}

export const SectionNavigation = ({
  sectionNavigation,
  className,
}: ISectionNavigationProps) => {
  const t = useTranslations('sectionNavigation');
  const { title: sectionTitle, root, pages, parentSection } = sectionNavigation;
  const { isGrouped, groups } = toSectionNavigationGroups({
    root,
    pages,
    otherSectionsLabel: t('otherSections'),
  });
  // A group is marked current when the current page sits inside it, so the last match is the page itself.
  const currentPage = [
    root,
    ...pages.flatMap((page) => [page, ...(page.pages ?? [])]),
  ].findLast(({ isCurrent }) => isCurrent);
  const backLink = parentSection && {
    label: parentSection.title,
    href: routes.landingPage(parentSection.path),
    ariaLabel: t('backTo', { title: parentSection.title }),
  };

  return (
    <SidebarNav
      className={className}
      groups={groups}
      activeHref={currentPage && routes.landingPage(currentPage.path)}
      label={sectionTitle ?? t('label')}
      heading={
        isGrouped
          ? {
              label: sectionTitle ?? root.title,
              href: routes.landingPage(root.path),
            }
          : undefined
      }
      ariaCurrent="page"
      backLink={backLink}
      hasRootItem={!isGrouped}
      hasBodyFont={isGrouped}
    />
  );
};

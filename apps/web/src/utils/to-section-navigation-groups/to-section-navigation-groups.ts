import { routes } from '@shinefold/config';
import type {
  TLandingBreadcrumb,
  TLandingSectionNavigation,
} from '@shinefold/service';
import { hasLength, isUndefined } from '@shinefold/utils/primitives';
import type {
  TSidebarNavGroup,
  TSidebarNavItem,
} from '@web/components/shared/sidebar-nav';

type TSectionNavigationGroupsInput = Pick<
  TLandingSectionNavigation,
  'root' | 'pages'
> & {
  otherSectionsLabel: string;
};

const toItem = (
  { title, path }: TLandingBreadcrumb,
  level: TSidebarNavItem['level'],
): TSidebarNavItem => ({
  label: title,
  href: routes.landingPage(path),
  level,
});

const toTopLevelItem = (page: TLandingBreadcrumb) => toItem(page, 1);

export const hasSubPageGroups = ({
  pages,
}: Pick<TLandingSectionNavigation, 'pages'>) =>
  pages.some((page) => !isUndefined(page.pages));

export const toSectionNavigationGroups = ({
  root,
  pages,
  otherSectionsLabel,
}: TSectionNavigationGroupsInput): TSidebarNavGroup[] => {
  if (!hasSubPageGroups({ pages })) {
    return [
      {
        items: [toItem(root, 1), ...pages.map((page) => toItem(page, 2))],
      },
    ];
  }

  const currentGroup = pages.find((page) => page.isCurrent && page.pages);
  if (!currentGroup?.pages) {
    return [{ label: root.title, items: pages.map(toTopLevelItem) }];
  }

  const otherPages = pages.filter((page) => page !== currentGroup);

  return [
    {
      label: currentGroup.title,
      href: routes.landingPage(currentGroup.path),
      items: currentGroup.pages.map(toTopLevelItem),
    },
    ...(hasLength(otherPages)
      ? [{ label: otherSectionsLabel, items: otherPages.map(toTopLevelItem) }]
      : []),
  ];
};

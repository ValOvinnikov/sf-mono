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

type TSectionNavigationGroups = {
  isGrouped: boolean;
  groups: TSidebarNavGroup[];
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

export const toSectionNavigationGroups = ({
  root,
  pages,
  otherSectionsLabel,
}: TSectionNavigationGroupsInput): TSectionNavigationGroups => {
  if (!pages.some((page) => !isUndefined(page.pages))) {
    return {
      isGrouped: false,
      groups: [
        {
          items: [toItem(root, 1), ...pages.map((page) => toItem(page, 2))],
        },
      ],
    };
  }

  const currentGroup = pages.find((page) => page.isCurrent && page.pages);
  if (!currentGroup?.pages) {
    return { isGrouped: true, groups: [{ items: pages.map(toTopLevelItem) }] };
  }

  const otherPages = pages.filter((page) => page !== currentGroup);

  return {
    isGrouped: true,
    groups: [
      {
        label: currentGroup.title,
        href: routes.landingPage(currentGroup.path),
        items: currentGroup.pages.map(toTopLevelItem),
      },
      ...(hasLength(otherPages)
        ? [{ label: otherSectionsLabel, items: otherPages.map(toTopLevelItem) }]
        : []),
    ],
  };
};

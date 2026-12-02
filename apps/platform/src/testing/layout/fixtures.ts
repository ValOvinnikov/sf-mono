import { faker } from '@faker-js/faker';
import type { TAccount } from '@platform/components/features/layout/account-menu';
import type {
  TNavItemBadge,
  TNavItemStatus,
} from '@platform/components/features/layout/nav-item-content';
import type {
  TSidebarNavItem,
  TSidebarNavSection,
} from '@platform/components/features/layout/sidebar';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { TTenantSwitcherItem } from '@platform/utils/tenant-switcher-items/tenant-switcher-items';
import { ICONS } from '@shinefold/config';

type TNavLinkItem = Extract<TSidebarNavItem, { href: string }>;
type TNavInertItem = Exclude<TSidebarNavItem, TNavLinkItem>;

export const mockNavBadge = (
  overrides: Partial<TNavItemBadge> = {},
): TNavItemBadge => ({
  label: faker.lorem.words(2),
  tone: BADGE_TONE.NEUTRAL,
  ...overrides,
});

export const mockNavStatus = (
  overrides: Partial<TNavItemStatus> = {},
): TNavItemStatus => ({
  text: faker.lorem.words(3),
  icon: ICONS.MAIL,
  tone: BADGE_TONE.WARN,
  ...overrides,
});

export const mockNavLinkItem = (
  overrides: Partial<TNavLinkItem> = {},
): TNavLinkItem => ({
  label: faker.lorem.word(),
  icon: ICONS.GRID,
  href: `/${faker.lorem.slug()}`,
  ...overrides,
});

export const mockNavInertItem = (
  overrides: Partial<TNavInertItem> = {},
): TNavInertItem => ({
  label: faker.lorem.word(),
  icon: ICONS.GLOBE,
  ...overrides,
});

export const mockNavSection = (
  overrides: Partial<TSidebarNavSection> = {},
): TSidebarNavSection => ({
  label: faker.company.name(),
  items: [mockNavLinkItem()],
  ...overrides,
});

export const mockAccount = (overrides: Partial<TAccount> = {}): TAccount => ({
  name: faker.person.fullName(),
  email: faker.internet.email(),
  roleLine: faker.lorem.words(3),
  ...overrides,
});

export const mockTenantSwitcherItem = (
  overrides: Partial<TTenantSwitcherItem> = {},
): TTenantSwitcherItem => ({
  id: faker.string.uuid(),
  name: faker.company.name(),
  primaryDomain: faker.internet.domainName(),
  isArchived: false,
  ...overrides,
});

export const MOCK_LAYOUT_CHILD = 'layout-child';

export const mockDashboardStudioInnerPath = () =>
  `${adminRoutes.dashboardStudio()}/${faker.lorem.slug()}`;

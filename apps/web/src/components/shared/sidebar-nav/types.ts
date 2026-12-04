export type TSidebarNavLink = {
  label: string;
  href: string;
};

export type TSidebarNavItem = TSidebarNavLink & {
  level: 1 | 2;
};

export type TSidebarNavGroup = {
  label?: string;
  href?: string;
  items: TSidebarNavItem[];
};

export type TSidebarNavBackLink = TSidebarNavLink & {
  ariaLabel: string;
};

export type TSidebarNavAriaCurrent = 'location' | 'page';

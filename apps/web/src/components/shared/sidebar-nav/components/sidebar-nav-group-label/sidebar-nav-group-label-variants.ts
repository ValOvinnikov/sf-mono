import { tv } from '@shinefold/ui/lib/styling';

export const sidebarNavGroupLabelVariants = tv({
  slots: {
    label: [
      'mb-2 block w-fit rounded-md',
      'font-mono text-label tracking-label uppercase text-subtle',
    ],
  },
  variants: {
    isLink: {
      true: {
        label: [
          'underline decoration-border underline-offset-4',
          'transition-colors duration-base ease-smooth',
          'hover:text-text hover:decoration-border-emphasis',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary',
          'focus-visible:ring-offset-2 focus-visible:ring-offset-ambient',
        ],
      },
    },
    isActive: {
      true: {
        label: [
          'font-semibold text-sidenav-current-text decoration-sidenav-current-bar decoration-2',
          'hover:text-sidenav-current-text hover:decoration-sidenav-current-bar',
        ],
      },
    },
  },
});

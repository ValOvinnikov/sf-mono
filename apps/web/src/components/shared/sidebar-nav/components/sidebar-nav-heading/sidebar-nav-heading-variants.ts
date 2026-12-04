import { tv } from '@shinefold/ui/lib/styling';

export const sidebarNavHeadingVariants = tv({
  slots: {
    heading: [
      'mb-4 block',
      'font-display font-medium text-lg leading-tight tracking-tight-card text-text',
    ],
    link: [
      'rounded-md text-inherit underline decoration-border underline-offset-4',
      'transition-colors duration-base ease-smooth',
      'hover:decoration-border-emphasis',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary',
      'focus-visible:ring-offset-2 focus-visible:ring-offset-ambient',
    ],
  },
  variants: {
    isActive: {
      true: {
        link: [
          'text-sidenav-current-text decoration-sidenav-current-bar decoration-2',
          'hover:decoration-sidenav-current-bar',
        ],
      },
    },
  },
});

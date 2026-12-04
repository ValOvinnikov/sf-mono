import { tv } from '@shinefold/ui/lib/styling';

export const sidebarNavGroupVariants = tv({
  slots: {
    label: [
      'mb-2 block w-fit rounded-md',
      'font-mono text-label tracking-label uppercase text-subtle no-underline',
    ],
  },
  variants: {
    isLink: {
      true: {
        label: [
          'transition-colors duration-base ease-smooth',
          'hover:text-text',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary',
          'focus-visible:ring-offset-2 focus-visible:ring-offset-ambient',
        ],
      },
    },
    isActive: {
      true: {
        label: ['text-sidenav-current-text hover:text-sidenav-current-text'],
      },
    },
  },
});

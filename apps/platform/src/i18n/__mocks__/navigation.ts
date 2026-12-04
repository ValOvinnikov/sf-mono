import { DATA_PREFETCH_ATTRIBUTE } from '@platform/testing/navigation';
import { createRouterStub } from '@platform/testing/router-stub';
import type { TNullable } from '@shinefold/config';
import { type ComponentPropsWithoutRef, createElement } from 'react';
import { omit } from 'remeda';

export const Link = ({
  href,
  children,
  prefetch,
  ...rest
}: ComponentPropsWithoutRef<'a'> & {
  href: string;
  prefetch?: TNullable<boolean>;
  scroll?: boolean;
  onNavigate?: () => void;
}) =>
  createElement(
    'a',
    {
      href,
      [DATA_PREFETCH_ATTRIBUTE]: prefetch,
      ...omit(rest, ['scroll', 'onNavigate']),
    },
    children,
  );

export const usePathname = vi.fn(() => '/');

export const useRouter = vi.fn(createRouterStub);

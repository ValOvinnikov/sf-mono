import { createRouterStub } from '@platform/testing/router-stub';
import {
  type AnchorHTMLAttributes,
  createElement,
  type MouseEvent,
  type ReactNode,
} from 'react';

const router = createRouterStub();

export const useRouter = vi.fn(() => router);

export const usePathname = vi.fn(() => '/');

type TBaseLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  children?: ReactNode;
  onNavigate?: (event: { preventDefault: () => void }) => void;
};

export const BaseLink = ({
  href,
  children,
  onNavigate,
  ...props
}: TBaseLinkProps) =>
  createElement(
    'a',
    {
      ...props,
      href,
      onClick: (event: MouseEvent) => {
        event.preventDefault();
        let isPrevented = false;
        onNavigate?.({
          preventDefault: () => {
            isPrevented = true;
          },
        });
        if (!isPrevented) router.push(href);
      },
    },
    children,
  );

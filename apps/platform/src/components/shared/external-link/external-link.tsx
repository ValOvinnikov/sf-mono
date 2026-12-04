import { NewTabHint } from '@platform/components/shared/new-tab-hint';
import type { TControlAria } from '@shinefold/config';
import type { IWithClassName } from '@shinefold/config/types';
import type { ReactNode } from 'react';

export type TExternalLinkProps = IWithClassName & {
  href: string;
  children?: ReactNode;
  aria?: Pick<TControlAria, 'label' | 'describedBy'>;
  title?: string;
};

export const ExternalLink = ({
  href,
  children,
  className,
  aria,
  title,
}: TExternalLinkProps) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={className}
    aria-label={aria?.label}
    aria-describedby={aria?.describedBy}
    title={title}
  >
    {children} <NewTabHint />
  </a>
);

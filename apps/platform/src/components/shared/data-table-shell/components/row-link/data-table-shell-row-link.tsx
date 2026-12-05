'use client';

import { useDataTableShellStacked } from '@platform/components/shared/data-table-shell/data-table-shell-stacked-context';
import { dataTableShellVariants } from '@platform/components/shared/data-table-shell/data-table-shell-variants';
import { LinkButton } from '@platform/components/shared/link-button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { SIZE } from '@shinefold/config';
import type { ReactNode } from 'react';

export type TDataTableShellRowLinkProps = {
  href: string;
  ariaLabel: string;
  children: ReactNode;
};

export const DataTableShellRowLink = ({
  href,
  ariaLabel,
  children,
}: TDataTableShellRowLinkProps) => {
  const { hasPhoneRowLink } = useDataTableShellStacked();
  const { rowLink } = dataTableShellVariants({ hasPhoneRowLink });

  return (
    <LinkButton
      href={href}
      buttonStyle={{ variant: BUTTON_VARIANT.SECONDARY, size: SIZE.SM }}
      className={rowLink()}
      ariaLabel={ariaLabel}
      hasArrow={true}
    >
      {children}
    </LinkButton>
  );
};

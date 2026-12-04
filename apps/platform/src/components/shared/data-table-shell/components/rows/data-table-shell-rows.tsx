'use client';

import { useDataTableShellLoading } from '@platform/components/shared/data-table-shell/data-table-shell-loading-context';
import { dataTableShellVariants } from '@platform/components/shared/data-table-shell/data-table-shell-variants';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { DATA_TABLE_SHELL_ROWS_TEST_ID } from '@platform/constants/data-table';
import type { IWithChildren } from '@shinefold/config/react';
import { useTranslations } from 'next-intl';

export const DataTableShellRows = ({ children }: IWithChildren) => {
  const t = useTranslations('dataTableShell');
  const isLoading = useDataTableShellLoading()?.isLoading ?? false;
  const { rows, visuallyHidden } = dataTableShellVariants({ isLoading });

  return (
    <>
      <div
        className={rows()}
        aria-busy={isLoading || undefined}
        data-testid={DATA_TABLE_SHELL_ROWS_TEST_ID}
      >
        {children}
      </div>
      <p role={ARIA_ROLE.STATUS} className={visuallyHidden()}>
        {isLoading && t('loading')}
      </p>
    </>
  );
};

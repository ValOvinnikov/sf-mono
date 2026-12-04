'use client';

import { useDataTableShellLoading } from '@platform/components/shared/data-table-shell/data-table-shell-loading-context';
import { dataTableShellVariants } from '@platform/components/shared/data-table-shell/data-table-shell-variants';
import { LoadingStatus } from '@platform/components/shared/loading-status';
import { DATA_TABLE_SHELL_ROWS_TEST_ID } from '@platform/constants/data-table';
import type { IWithChildren } from '@shinefold/config/react';
import { useTranslations } from 'next-intl';

export const DataTableShellRows = ({ children }: IWithChildren) => {
  const t = useTranslations('dataTableShell');
  const { isLoading } = useDataTableShellLoading();
  const { rows } = dataTableShellVariants({ isLoading });

  return (
    <>
      <div
        className={rows()}
        aria-busy={isLoading || undefined}
        data-testid={DATA_TABLE_SHELL_ROWS_TEST_ID}
      >
        {children}
      </div>
      <LoadingStatus isLoading={isLoading} label={t('loading')} />
    </>
  );
};

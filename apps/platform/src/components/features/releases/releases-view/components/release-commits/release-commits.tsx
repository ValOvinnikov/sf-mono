import { Alert } from '@platform/components/shared/alert';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import {
  DATA_TABLE_PHONE_ROLE,
  DATA_TABLE_STACKING,
} from '@platform/constants/data-table';
import { RELEASE_COMMITS_COLUMN } from '@platform/constants/release';
import type { TComparedCommit } from '@platform/server/github/github-commit';
import { formatDate } from '@platform/utils/format-date/format-date';
import { shortSha } from '@platform/utils/short-sha/short-sha';
import { ALERT_TYPE } from '@shinefold/config';
import { useLocale, useTranslations } from 'next-intl';

import { releaseCommitsVariants } from './release-commits-variants';

export type TReleaseCommitsProps = {
  commits: TComparedCommit[];
  totalCommits: number;
  lastTag: string;
};

const firstLine = (message: string) => message.split('\n')[0];

export const ReleaseCommits = ({
  commits,
  totalCommits,
  lastTag,
}: TReleaseCommitsProps) => {
  const t = useTranslations('releaseCommits');
  const locale = useLocale();
  const { root, sha } = releaseCommitsVariants();

  return (
    <div className={root()}>
      {commits.length < totalCommits && (
        <Alert
          type={ALERT_TYPE.INFO}
          description={t('newestOnly', {
            shown: commits.length,
            total: totalCommits,
          })}
        />
      )}
      <DataTableShell
        items={commits}
        ariaLabel={t('ariaLabel', { tag: lastTag })}
        emptyMessage={t('empty', { tag: lastTag })}
        stacking={DATA_TABLE_STACKING.ROWS}
        columns={[
          {
            key: RELEASE_COMMITS_COLUMN.SHA,
            label: t('columnCommit'),
            phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
          },
          {
            key: RELEASE_COMMITS_COLUMN.MESSAGE,
            label: t('columnMessage'),
            phoneRole: DATA_TABLE_PHONE_ROLE.TITLE,
          },
          {
            key: RELEASE_COMMITS_COLUMN.AUTHOR,
            label: t('columnAuthor'),
            phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
          },
          {
            key: RELEASE_COMMITS_COLUMN.DATE,
            label: t('columnDate'),
            phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
          },
        ]}
        renderRow={({ sha: commitSha, message, authorName, authoredAt }) => (
          <DataTableShell.Row key={commitSha}>
            <DataTableShell.Cell column={RELEASE_COMMITS_COLUMN.SHA}>
              <span className={sha()}>{shortSha(commitSha)}</span>
            </DataTableShell.Cell>
            <DataTableShell.Cell column={RELEASE_COMMITS_COLUMN.MESSAGE}>
              {firstLine(message)}
            </DataTableShell.Cell>
            <DataTableShell.Cell column={RELEASE_COMMITS_COLUMN.AUTHOR}>
              {authorName}
            </DataTableShell.Cell>
            <DataTableShell.Cell column={RELEASE_COMMITS_COLUMN.DATE}>
              {authoredAt && (
                <time dateTime={authoredAt}>
                  {formatDate(new Date(authoredAt), locale)}
                </time>
              )}
            </DataTableShell.Cell>
          </DataTableShell.Row>
        )}
      />
    </div>
  );
};

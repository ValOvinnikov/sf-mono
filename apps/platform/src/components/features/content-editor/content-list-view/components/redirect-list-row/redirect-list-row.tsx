import { ContentLanguageLink } from '@platform/components/features/content-editor/content-language-link';
import { RedirectAdded } from '@platform/components/features/content-editor/content-list-view/components/redirect-added/redirect-added';
import { ContentRowMenu } from '@platform/components/features/content-editor/content-row-menu';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import { Text } from '@platform/components/shared/text';
import { CONTENT_LIST_COLUMN } from '@platform/constants/content-list';
import type { TContentListTarget } from '@platform/utils/content-list-query/content-list-query';
import type { TContentListRow } from '@platform/utils/content-list-row/content-list-row';
import { toRedirectListEntry } from '@platform/utils/redirect-list-entry/redirect-list-entry';
import { useUntitledContentTitle } from '@platform/utils/use-untitled-content-title/use-untitled-content-title';
import { useTranslations } from 'next-intl';

import { redirectListRowVariants } from './redirect-list-row-variants';

export type TRedirectListRowProps = {
  row: TContentListRow;
  target: TContentListTarget;
};

export const RedirectListRow = ({ row, target }: TRedirectListRowProps) => {
  const t = useTranslations('contentList');
  const untitled = useUntitledContentTitle();
  const {
    id,
    type,
    title,
    createdAt,
    updatedByName,
    href,
    status: documentStatus,
  } = row;
  const { to, isPrefix, status, isAutomatic } = toRedirectListEntry(row);
  const from = title ?? untitled(type);
  const { address } = redirectListRowVariants();
  const shownAddress = (path: string) => (
    <Text as="span" className={address()}>
      {isPrefix ? t('prefixAddress', { address: path }) : path}
    </Text>
  );

  return (
    <DataTableShell.Row>
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.FROM}>
        <ContentLanguageLink href={href} hasPhoneTapArea={true}>
          {shownAddress(from)}
        </ContentLanguageLink>
      </DataTableShell.Cell>
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.TO}>
        {to && shownAddress(to)}
      </DataTableShell.Cell>
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.KIND}>
        {t(`redirectKinds.${status}`)}
      </DataTableShell.Cell>
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.ADDED}>
        {createdAt && (
          <RedirectAdded
            createdAt={createdAt}
            updatedByName={updatedByName}
            isAutomatic={isAutomatic}
          />
        )}
      </DataTableShell.Cell>
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.ACTIONS}>
        {isAutomatic ? (
          <Text as="span" variant="meta">
            {t('readOnly')}
          </Text>
        ) : (
          <ContentRowMenu
            target={target}
            documentId={id}
            type={type}
            title={from}
            status={documentStatus}
          />
        )}
      </DataTableShell.Cell>
    </DataTableShell.Row>
  );
};

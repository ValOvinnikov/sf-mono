import { ContentLanguages } from '@platform/components/features/content-editor/content-list-view/components/content-languages/content-languages';
import { ContentRowMenu } from '@platform/components/features/content-editor/content-list-view/components/content-row-menu/content-row-menu';
import { ContentUpdatedAt } from '@platform/components/features/content-editor/content-list-view/components/content-updated-at/content-updated-at';
import { DocumentStatusBadge } from '@platform/components/features/content-editor/document-status-badge';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import { TextLink } from '@platform/components/shared/text-link';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_LIST_COLUMN } from '@platform/constants/content-list';
import type { TContentListTarget } from '@platform/utils/content-list-query/content-list-query';
import type { TContentListRow } from '@platform/utils/content-list-row/content-list-row';
import { useUntitledContentTitle } from '@platform/utils/use-untitled-content-title/use-untitled-content-title';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

export type TContentListRowProps = {
  row: TContentListRow;
  target: TContentListTarget;
};

export const ContentListRow = ({ row, target }: TContentListRowProps) => {
  const t = useTranslations('contentList');
  const untitled = useUntitledContentTitle();
  const { id, type, title, status, languages, updatedAt, href } = row;
  const shownTitle = title ?? untitled(type);
  const hasKind = target.section === CONTENT_SECTION.REUSABLE_BLOCKS;

  return (
    <DataTableShell.Row>
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.TITLE}>
        <TextLink href={href}>{shownTitle}</TextLink>
      </DataTableShell.Cell>
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.STATUS}>
        <DocumentStatusBadge status={status} />
      </DataTableShell.Cell>
      {hasKind && (
        <DataTableShell.Cell column={CONTENT_LIST_COLUMN.KIND}>
          {t(`kinds.${type}`)}
        </DataTableShell.Cell>
      )}
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.LANGUAGES}>
        {hasLength(languages) && <ContentLanguages languages={languages} />}
      </DataTableShell.Cell>
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.UPDATED}>
        <ContentUpdatedAt updatedAt={updatedAt} />
      </DataTableShell.Cell>
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.ACTIONS}>
        <ContentRowMenu target={target} documentId={id} title={shownTitle} />
      </DataTableShell.Cell>
    </DataTableShell.Row>
  );
};

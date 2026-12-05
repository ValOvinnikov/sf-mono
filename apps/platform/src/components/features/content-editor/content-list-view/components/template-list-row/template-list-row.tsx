import { ContentLanguageLink } from '@platform/components/features/content-editor/content-language-link';
import { TemplateRowMenu } from '@platform/components/features/content-editor/content-list-view/components/template-row-menu/template-row-menu';
import { ContentStatusBadge } from '@platform/components/features/content-editor/content-status-badge';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import { CONTENT_LIST_COLUMN } from '@platform/constants/content-list';
import type { TContentListTarget } from '@platform/utils/content-list-query/content-list-query';
import type { TTemplateListRow } from '@platform/utils/template-list-page/template-list-page';
import { useUntitledContentTitle } from '@platform/utils/use-untitled-content-title/use-untitled-content-title';
import { useTranslations } from 'next-intl';

import { templateListRowVariants } from './template-list-row-variants';

export type TTemplateListRowProps = {
  row: TTemplateListRow;
  target: TContentListTarget;
};

export const TemplateListRow = ({ row, target }: TTemplateListRowProps) => {
  const t = useTranslations('templateList');
  const tModules = useTranslations('moduleList');
  const tKinds = useTranslations('templateEditor.kinds');
  const untitled = useUntitledContentTitle();
  const { id, type, title, status, href, useCount, isOnlyOfKind } = row;
  const shownTitle = title ?? untitled(type);
  const { muted } = templateListRowVariants();

  return (
    <DataTableShell.Row>
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.TITLE}>
        <ContentLanguageLink href={href} isPlain={true}>
          {title ?? <span className={muted()}>{shownTitle}</span>}
        </ContentLanguageLink>
      </DataTableShell.Cell>
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.KIND}>
        {tKinds(`${type}.name`)}
      </DataTableShell.Cell>
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.USED_BY}>
        {useCount > 0 ? (
          tModules('pageCount', { count: useCount })
        ) : (
          <span className={muted()}>{t('notUsed')}</span>
        )}
      </DataTableShell.Cell>
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.STATUS}>
        <ContentStatusBadge status={status} />
      </DataTableShell.Cell>
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.ACTIONS}>
        <TemplateRowMenu
          target={target}
          document={{ id, type, title: shownTitle, status }}
          onlyOfKindReason={
            isOnlyOfKind
              ? t('onlyOfKind', { kindPlural: tKinds(`${type}.other`) })
              : undefined
          }
        />
      </DataTableShell.Cell>
    </DataTableShell.Row>
  );
};

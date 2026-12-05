import { contentListRowVariants } from '@platform/components/features/content-editor/content-list-view/components/content-list-row/content-list-row-variants';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import { CONTENT_LIST_COLUMN } from '@platform/constants/content-list';
import type { TTemplateListRow } from '@platform/utils/template-list-page/template-list-page';
import { useTranslations } from 'next-intl';

type TTemplateRowCellsProps = {
  row: TTemplateListRow;
};

export const TemplateRowCells = ({
  row: { type, useCount },
}: TTemplateRowCellsProps) => {
  const t = useTranslations('templateList');
  const tModules = useTranslations('moduleList');
  const tKinds = useTranslations('templateEditor.kinds');
  const { muted } = contentListRowVariants();

  return (
    <>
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
    </>
  );
};

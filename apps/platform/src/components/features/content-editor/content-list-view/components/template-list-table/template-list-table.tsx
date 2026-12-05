import { ContentListFooterEnd } from '@platform/components/features/content-editor/content-list-view/components/content-list-footer-end/content-list-footer-end';
import { ContentListRow } from '@platform/components/features/content-editor/content-list-view/components/content-list-row/content-list-row';
import { ContentListToolbar } from '@platform/components/features/content-editor/content-list-view/components/content-list-toolbar/content-list-toolbar';
import { TemplateRowCells } from '@platform/components/features/content-editor/content-list-view/components/template-row-cells/template-row-cells';
import { TemplateRowMenu } from '@platform/components/features/content-editor/content-list-view/components/template-row-menu/template-row-menu';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_LIST_FILTER_CONTROL } from '@platform/constants/content-list';
import { DATA_TABLE_STACKING } from '@platform/constants/data-table';
import { TEMPLATE_KIND_TYPES } from '@platform/constants/template-kinds';
import { TEMPLATE_KIND_FILTER_ALL } from '@platform/constants/template-list';
import type { TContentTrashLink } from '@platform/server/content-editor/load-content-trash';
import { contentListEmptyMessage } from '@platform/utils/content-list-empty-message/content-list-empty-message';
import type { TContentListTarget } from '@platform/utils/content-list-query/content-list-query';
import type { TTemplateListPage } from '@platform/utils/template-list-page/template-list-page';
import {
  templateKindFilter,
  type TTemplateKindFilter,
  type TTemplateListQuery,
} from '@platform/utils/template-list-query/template-list-query';
import { useTranslations } from 'next-intl';

import { useTemplateListColumns } from './use-template-list-columns';

const { TEMPLATES } = CONTENT_SECTION;

export type TTemplateListTableProps = {
  target: TContentListTarget;
  query: TTemplateListQuery;
  list: TTemplateListPage;
  trash: TContentTrashLink;
};

export const TemplateListTable = ({
  target,
  query: { kind, ...location },
  list: { rows, sectionTotal },
  trash,
}: TTemplateListTableProps) => {
  const t = useTranslations('templateList');
  const tEditor = useTranslations('contentEditor');
  const tKinds = useTranslations('templateEditor.kinds');
  const columns = useTemplateListColumns();

  return (
    <DataTableShell
      items={rows}
      ariaLabel={tEditor(`sections.${TEMPLATES}.name`)}
      emptyMessage={contentListEmptyMessage(tEditor, {
        section: TEMPLATES,
        search: location.search,
        sectionTotal,
        translationLanguageName: undefined,
      })}
      stacking={DATA_TABLE_STACKING.LINKED_ROWS}
      columns={columns}
      renderRow={(row) => (
        <ContentListRow
          key={row.id}
          row={row}
          target={target}
          hasLanguages={false}
          cells={<TemplateRowCells row={row} />}
          menu={<TemplateRowMenu target={target} row={row} />}
        />
      )}
    >
      <DataTableShell.Toolbar>
        <ContentListToolbar<TTemplateKindFilter>
          location={location}
          filter={{
            ...templateKindFilter,
            control: CONTENT_LIST_FILTER_CONTROL.SELECT,
            label: t('columnUsedFor'),
            value: kind,
            options: [
              { value: TEMPLATE_KIND_FILTER_ALL, label: t('allKinds') },
              ...TEMPLATE_KIND_TYPES.map((type) => ({
                value: type,
                label: tKinds(`${type}.name`),
              })),
            ],
          }}
          listPath={target.listPath}
          searchPlaceholder={t('searchPlaceholder')}
        />
      </DataTableShell.Toolbar>
      <DataTableShell.Footer>
        <span>{t('count', { count: rows.length })}</span>
        <ContentListFooterEnd trash={trash} />
      </DataTableShell.Footer>
    </DataTableShell>
  );
};

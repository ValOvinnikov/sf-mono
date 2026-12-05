import { ContentListFooterEnd } from '@platform/components/features/content-editor/content-list-view/components/content-list-footer-end/content-list-footer-end';
import { ContentListRow } from '@platform/components/features/content-editor/content-list-view/components/content-list-row/content-list-row';
import { ContentListToolbar } from '@platform/components/features/content-editor/content-list-view/components/content-list-toolbar/content-list-toolbar';
import { ModuleRowCells } from '@platform/components/features/content-editor/content-list-view/components/module-row-cells/module-row-cells';
import { ModuleTypeGlyph } from '@platform/components/features/content-editor/module-type-glyph/module-type-glyph';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { DATA_TABLE_STACKING } from '@platform/constants/data-table';
import { MODULE_LIST_FILTER } from '@platform/constants/module-list';
import { MODULE_TYPE_GLYPH_SIZE } from '@platform/constants/module-type-glyph';
import type { TContentTrashLink } from '@platform/server/content-editor/load-content-trash';
import { contentListEmptyMessage } from '@platform/utils/content-list-empty-message/content-list-empty-message';
import type { TContentListTarget } from '@platform/utils/content-list-query/content-list-query';
import { findModuleType } from '@platform/utils/module-kind-groups/module-kind-groups';
import type {
  TModuleListPage,
  TModuleListRow,
} from '@platform/utils/module-list-page/module-list-page';
import {
  moduleListFilter,
  type TModuleListQuery,
} from '@platform/utils/module-list-query/module-list-query';
import type { TContentModuleKind } from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';

import { useModuleListColumns } from './use-module-list-columns';
import { useModuleListFilterOptions } from './use-module-list-filter-options';

const { MODULES } = CONTENT_SECTION;

type TModuleListEntry =
  | { kind: TContentModuleKind; row?: never }
  | { kind?: never; row: TModuleListRow };

export type TModuleListTableProps = {
  target: TContentListTarget;
  query: TModuleListQuery;
  list: TModuleListPage;
  trash: TContentTrashLink;
};

export const ModuleListTable = ({
  target,
  query: { filter, ...location },
  list: { groups, counts, sectionTotal, translationLanguage, isMultilingual },
  trash,
}: TModuleListTableProps) => {
  const t = useTranslations('moduleList');
  const tList = useTranslations('contentList');
  const tEditor = useTranslations('contentEditor');
  const tPicker = useTranslations('modulePicker');
  const tLanguage = useTranslations('languageNames');
  const columns = useModuleListColumns(isMultilingual);
  const filterOptions = useModuleListFilterOptions(
    counts,
    Boolean(translationLanguage),
  );
  const entries: TModuleListEntry[] = groups.flatMap(({ kind, rows }) => [
    { kind },
    ...rows.map((row) => ({ row })),
  ]);

  return (
    <DataTableShell
      items={entries}
      ariaLabel={tEditor(`sections.${MODULES}.name`)}
      emptyMessage={contentListEmptyMessage(tEditor, {
        section: MODULES,
        status: filter === MODULE_LIST_FILTER.UNTRANSLATED ? filter : undefined,
        search: location.search,
        sectionTotal,
        translationLanguageName:
          translationLanguage && tLanguage(translationLanguage),
      })}
      stacking={DATA_TABLE_STACKING.LINKED_ROWS}
      columns={columns}
      renderRow={({ kind, row }) => {
        if (!row) {
          return (
            <DataTableShell.GroupRow key={kind}>
              {tPicker(`kind.${kind}`)}
            </DataTableShell.GroupRow>
          );
        }
        const moduleType = findModuleType(row.type);

        return (
          <ContentListRow
            key={row.id}
            row={row}
            target={target}
            hasLanguages={isMultilingual}
            titleStart={
              moduleType && (
                <ModuleTypeGlyph
                  type={moduleType}
                  size={MODULE_TYPE_GLYPH_SIZE.ROW}
                />
              )
            }
            cells={<ModuleRowCells row={row} />}
          />
        );
      }}
    >
      <DataTableShell.Toolbar>
        <ContentListToolbar
          location={location}
          filter={{
            ...moduleListFilter,
            label: t('columnUsedOn'),
            value: filter,
            options: filterOptions,
          }}
          listPath={target.listPath}
          searchPlaceholder={tList('searchPlaceholder')}
        />
      </DataTableShell.Toolbar>
      <DataTableShell.Footer>
        <ContentListFooterEnd trash={trash} />
      </DataTableShell.Footer>
    </DataTableShell>
  );
};

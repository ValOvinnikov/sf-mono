import { ContentListHeader } from '@platform/components/features/content-editor/content-list-header';
import { ModuleListRow } from '@platform/components/features/content-editor/module-list-view/components/module-list-row/module-list-row';
import { ModuleListToolbar } from '@platform/components/features/content-editor/module-list-view/components/module-list-toolbar/module-list-toolbar';
import { NewModuleAction } from '@platform/components/features/content-editor/module-list-view/components/new-module-action/new-module-action';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import { PageStack } from '@platform/components/shared/page-stack';
import { TextLink } from '@platform/components/shared/text-link';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import type { TContentTrashLink } from '@platform/server/content-editor/load-content-trash';
import type { TContentListTarget } from '@platform/utils/content-list-query/content-list-query';
import type {
  TModuleListPage,
  TModuleListRow,
} from '@platform/utils/module-list-page/module-list-page';
import type { TModuleListQuery } from '@platform/utils/module-list-query/module-list-query';
import { ICONS } from '@shinefold/config';
import type { TContentModuleKind } from '@shinefold/config/constants';
import type { TContentModelContext } from '@shinefold/config/content-model';
import { useTranslations } from 'next-intl';

import { useModuleListColumns } from './use-module-list-columns';

const { MODULES } = CONTENT_SECTION;

type TModuleListEntry =
  | { kind: TContentModuleKind; row?: never }
  | { kind?: never; row: TModuleListRow };

export type TModuleListViewProps = {
  target: TContentListTarget;
  query: TModuleListQuery;
  list: TModuleListPage;
  trash: TContentTrashLink;
  modelContext: TContentModelContext;
};

export const ModuleListView = ({
  target,
  query,
  list: { groups, counts, sectionTotal, isMultilingual },
  trash,
  modelContext,
}: TModuleListViewProps) => {
  const t = useTranslations('contentList');
  const tEditor = useTranslations('contentEditor');
  const tPicker = useTranslations('modulePicker');
  const { tenantId, listPath } = target;
  const { search } = query;
  const columns = useModuleListColumns(isMultilingual);
  const entries: TModuleListEntry[] = groups.flatMap(({ kind, rows }) => [
    { kind },
    ...rows.map((row) => ({ row })),
  ]);
  const emptyMessage =
    sectionTotal === 0
      ? tEditor(`sections.${MODULES}.empty`)
      : search
        ? tEditor(`sections.${MODULES}.noMatches`, { search })
        : tEditor(`sections.${MODULES}.noFilterMatches`);

  return (
    <PageStack>
      <ContentListHeader
        section={MODULES}
        actions={
          <NewModuleAction
            tenantId={tenantId}
            listPath={listPath}
            modelContext={modelContext}
          />
        }
      />
      <DataTableShell
        items={entries}
        ariaLabel={tEditor(`sections.${MODULES}.name`)}
        emptyMessage={emptyMessage}
        isStacked={true}
        columns={columns}
        renderRow={({ kind, row }) =>
          row ? (
            <ModuleListRow
              key={row.id}
              row={row}
              target={target}
              hasLanguages={isMultilingual}
            />
          ) : (
            <DataTableShell.GroupRow key={kind}>
              {tPicker(`kind.${kind}`)}
            </DataTableShell.GroupRow>
          )
        }
      >
        <DataTableShell.Toolbar>
          <ModuleListToolbar
            query={query}
            counts={counts}
            listPath={listPath}
          />
        </DataTableShell.Toolbar>
        <DataTableShell.Footer>
          <TextLink href={trash.href} icon={ICONS.TRASH} hasPhoneTapArea={true}>
            {t('trashLink', { count: trash.count })}
          </TextLink>
        </DataTableShell.Footer>
      </DataTableShell>
    </PageStack>
  );
};

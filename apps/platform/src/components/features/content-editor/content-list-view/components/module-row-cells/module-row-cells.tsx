import { ModuleUsedOn } from '@platform/components/features/content-editor/content-list-view/components/module-used-on/module-used-on';
import { ModulePlanBadge } from '@platform/components/features/content-editor/module-plan-badge';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import { CONTENT_LIST_COLUMN } from '@platform/constants/content-list';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import { findModuleType } from '@platform/utils/module-kind-groups/module-kind-groups';
import type { TModuleListRow } from '@platform/utils/module-list-page/module-list-page';
import { useTranslations } from 'next-intl';

import { moduleRowCellsVariants } from './module-row-cells-variants';

type TModuleRowCellsProps = {
  row: TModuleListRow;
};

export const ModuleRowCells = ({
  row: { type, uses, lock },
}: TModuleRowCellsProps) => {
  const tModel = useTranslations('contentModel');
  const moduleType = findModuleType(type);

  return (
    <>
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.KIND}>
        <span className={moduleRowCellsVariants()}>
          {tModel(contentModelCopy.typeTitle(type))}
          {moduleType && <ModulePlanBadge type={moduleType} lock={lock} />}
        </span>
      </DataTableShell.Cell>
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.USED_ON}>
        <ModuleUsedOn uses={uses} />
      </DataTableShell.Cell>
    </>
  );
};

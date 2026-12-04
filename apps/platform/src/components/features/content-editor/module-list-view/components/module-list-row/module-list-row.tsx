import { ContentLanguageLink } from '@platform/components/features/content-editor/content-language-link';
import { ContentLanguages } from '@platform/components/features/content-editor/content-languages';
import { ContentRowMenu } from '@platform/components/features/content-editor/content-row-menu';
import { ContentStatusBadge } from '@platform/components/features/content-editor/content-status-badge';
import { ModuleUsedOn } from '@platform/components/features/content-editor/module-list-view/components/module-used-on/module-used-on';
import { ModulePlanBadge } from '@platform/components/features/content-editor/module-plan-badge';
import { ModuleTypeGlyph } from '@platform/components/features/content-editor/module-type-glyph/module-type-glyph';
import { SampleBadge } from '@platform/components/features/content-editor/sample-badge';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import { CONTENT_LIST_COLUMN } from '@platform/constants/content-list';
import { MODULE_TYPE_GLYPH_SIZE } from '@platform/constants/module-type-glyph';
import type { TContentListTarget } from '@platform/utils/content-list-query/content-list-query';
import { findModuleType } from '@platform/utils/module-kind-groups/module-kind-groups';
import type { TModuleListRow } from '@platform/utils/module-list-page/module-list-page';
import { useReferenceCopy } from '@platform/utils/use-reference-copy/use-reference-copy';
import { useUntitledContentTitle } from '@platform/utils/use-untitled-content-title/use-untitled-content-title';
import { hasLength } from '@shinefold/utils/primitives';

import { moduleListRowVariants } from './module-list-row-variants';

type TModuleListRowProps = {
  row: TModuleListRow;
  target: TContentListTarget;
  hasLanguages: boolean;
};

export const ModuleListRow = ({
  row,
  target,
  hasLanguages,
}: TModuleListRowProps) => {
  const untitled = useUntitledContentTitle();
  const { kindOf } = useReferenceCopy();
  const {
    id,
    type,
    title,
    status,
    publishedAt,
    languages,
    missingLanguages,
    href,
    uses,
    lock,
  } = row;
  const moduleType = findModuleType(type);
  const shownTitle = title ?? untitled(type);
  const { name, kind, muted } = moduleListRowVariants();

  return (
    <DataTableShell.Row>
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.TITLE}>
        <span className={name()}>
          {moduleType && (
            <ModuleTypeGlyph
              type={moduleType}
              size={MODULE_TYPE_GLYPH_SIZE.ROW}
            />
          )}
          <ContentLanguageLink
            href={href}
            hasPhoneTapArea={true}
            isPlain={true}
          >
            {title ?? <span className={muted()}>{shownTitle}</span>}
          </ContentLanguageLink>
          <SampleBadge documentId={id} />
        </span>
      </DataTableShell.Cell>
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.KIND}>
        <span className={kind()}>
          {kindOf(type)}
          {moduleType && <ModulePlanBadge type={moduleType} lock={lock} />}
        </span>
      </DataTableShell.Cell>
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.USED_ON}>
        <ModuleUsedOn uses={uses} />
      </DataTableShell.Cell>
      {hasLanguages && (
        <DataTableShell.Cell column={CONTENT_LIST_COLUMN.LANGUAGES}>
          {hasLength(languages) && (
            <ContentLanguages
              languages={languages}
              missingLanguages={missingLanguages}
            />
          )}
        </DataTableShell.Cell>
      )}
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.STATUS}>
        <ContentStatusBadge status={status} publishedAt={publishedAt} />
      </DataTableShell.Cell>
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.ACTIONS}>
        <ContentRowMenu
          target={target}
          documentId={id}
          type={type}
          title={shownTitle}
          status={status}
        />
      </DataTableShell.Cell>
    </DataTableShell.Row>
  );
};

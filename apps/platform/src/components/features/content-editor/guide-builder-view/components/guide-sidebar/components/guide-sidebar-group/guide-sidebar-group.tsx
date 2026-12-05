import { GuideAddRow } from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/components/guide-add-row/guide-add-row';
import { GuideSidebarItem } from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/components/guide-sidebar-item/guide-sidebar-item';
import { GuideSidebarRow } from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/components/guide-sidebar-row/guide-sidebar-row';
import { useGuideSidebarContext } from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/guide-sidebar-context';
import { guideSidebarVariants } from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/guide-sidebar-variants';
import { PageSiblingRows } from '@platform/components/features/content-editor/page-sibling-rows';
import { GUIDE_ROW_KIND, type TGuideRowKind } from '@platform/constants/guide';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { isUntranslatedPage } from '@platform/utils/untranslated-page-tree/untranslated-page-tree';

export type TGuideSidebarGroupProps = {
  parent: TPageTreeRow;
  kind: TGuideRowKind;
};

export const GuideSidebarGroup = ({
  parent,
  kind,
}: TGuideSidebarGroupProps) => {
  const context = useGuideSidebarContext();
  const { canEdit, onChoose } = context;
  const { id: parentId, children: rows } = parent;
  const isChapterList = kind === GUIDE_ROW_KIND.CHAPTER;
  const { list } = guideSidebarVariants({ isNested: !isChapterList });

  return (
    <PageSiblingRows
      parentId={parentId}
      rows={rows}
      edit={context}
      renderOverlayRow={(row) => (
        <GuideSidebarRow
          page={row}
          kind={kind}
          isChosen={false}
          onChoose={onChoose}
        />
      )}
    >
      <ul className={list()}>
        {rows.map((row, index) => (
          <GuideSidebarItem
            key={row.id}
            row={row}
            kind={kind}
            position={{ index, total: rows.length }}
          >
            {isChapterList && (
              <GuideSidebarGroup parent={row} kind={GUIDE_ROW_KIND.PAGE} />
            )}
          </GuideSidebarItem>
        ))}
        {canEdit && !isUntranslatedPage(parent) && (
          <GuideAddRow parent={parent} kind={kind} />
        )}
      </ul>
    </PageSiblingRows>
  );
};

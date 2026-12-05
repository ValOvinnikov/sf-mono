import { GuideTreeRow } from '@platform/components/features/content-editor/guide-tree-row';
import { PageSiblingRows } from '@platform/components/features/content-editor/page-sibling-rows';
import { GUIDE_ROW_KIND, type TGuideRowKind } from '@platform/constants/guide';
import { useGuideTreeContext } from '@platform/context/guide-tree-context';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import type { ReactNode } from 'react';

import { PagesPanelItem } from '../pages-panel-item/pages-panel-item';

import { pagesPanelGroupVariants } from './pages-panel-group-variants';

export type TPagesPanelGroupProps = {
  parent: TPageTreeRow;
  kind: TGuideRowKind;
  children?: ReactNode;
};

export const PagesPanelGroup = ({
  parent,
  kind,
  children,
}: TPagesPanelGroupProps) => {
  const context = useGuideTreeContext();
  const { id: parentId, children: rows } = parent;

  return (
    <PageSiblingRows
      parentId={parentId}
      rows={rows}
      edit={context}
      renderOverlayRow={(row) => (
        <GuideTreeRow
          page={row}
          kind={kind}
          isChosen={false}
          isCompact={true}
        />
      )}
    >
      <ul
        className={pagesPanelGroupVariants({
          isNested: kind === GUIDE_ROW_KIND.PAGE,
        })}
      >
        {rows.map((row, index) => (
          <PagesPanelItem
            key={row.id}
            row={row}
            kind={kind}
            position={{ index, total: rows.length }}
            renderPages={
              kind === GUIDE_ROW_KIND.CHAPTER
                ? (addBox) => (
                    <PagesPanelGroup parent={row} kind={GUIDE_ROW_KIND.PAGE}>
                      {addBox}
                    </PagesPanelGroup>
                  )
                : undefined
            }
          />
        ))}
        {children}
      </ul>
    </PageSiblingRows>
  );
};

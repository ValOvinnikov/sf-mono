import { GuidePageMenu } from '@platform/components/features/content-editor/guide-page-menu';
import { GuideTitleBox } from '@platform/components/features/content-editor/guide-title-box';
import { useGuideTreeView } from '@platform/components/features/content-editor/guide-tree/guide-tree-view-context';
import { GuideTreeRow } from '@platform/components/features/content-editor/guide-tree-row';
import { usePageSiblingRow } from '@platform/components/features/content-editor/page-sibling-rows';
import { IconSoloButton } from '@platform/components/shared/icon-solo-button';
import {
  SortableRowGrip,
  SortableRowMoves,
  type TSortableRowPosition,
} from '@platform/components/shared/sortable-rows';
import {
  GUIDE_ROW_KIND,
  GUIDE_TREE_ADD_PLACE,
  type TGuideRowKind,
} from '@platform/constants/guide';
import { ICON_SOLO_LOOK } from '@platform/constants/icon';
import { useGuideTreeContext } from '@platform/context/guide-tree-context';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { isUntranslatedPage } from '@platform/utils/untranslated-page-tree/untranslated-page-tree';
import { useGuideAddRow } from '@platform/utils/use-guide-add-row/use-guide-add-row';
import { ICONS } from '@shinefold/config';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { type ReactNode, useId } from 'react';

import { guideTreeItemVariants } from './guide-tree-item-variants';

export type TGuideTreeItemProps = {
  row: TPageTreeRow;
  kind: TGuideRowKind;
  position: TSortableRowPosition;
  renderPages?: (addBox: ReactNode) => ReactNode;
};

export const GuideTreeItem = ({
  row,
  kind,
  position,
  renderPages,
}: TGuideTreeItemProps) => {
  const t = useTranslations('guide');
  const tTree = useTranslations('pageTree');
  const pagesId = useId();
  const { canEdit } = useGuideTreeContext();
  const { chosenId, onChoose, addPlace, isCompact, isReadOnly, folding } =
    useGuideTreeView();
  const { title, isMovingHere, rowRef, rowStyle, classes, grip } =
    usePageSiblingRow(row);
  const addRow = useGuideAddRow(row.id);
  const { isOpen: isAdding, openerRef, open: openAdding } = addRow;
  const { id, children } = row;
  const isChapter = kind === GUIDE_ROW_KIND.CHAPTER;
  const canMove = canEdit && !isReadOnly && !isUntranslatedPage(row);
  const canAddUnder =
    isChapter && canMove && addPlace === GUIDE_TREE_ADD_PLACE.CHAPTER;
  const isFolding = isChapter && !!folding;
  const isOpen = !folding || folding.isChapterOpen(id) || isAdding;
  const { item, movingHere } = classes;
  const { line, foldSpace, count, menu } = guideTreeItemVariants({
    isCompact,
  });

  return (
    <li ref={rowRef} style={rowStyle} className={item()}>
      <div className={line()}>
        {canMove && <SortableRowGrip {...grip} />}
        {isFolding &&
          (hasArrayGotItems(children) ? (
            <IconSoloButton
              icon={isOpen ? ICONS.CHEVRON_DOWN : ICONS.CHEVRON_RIGHT}
              ariaLabel={t(isOpen ? 'hidePagesOf' : 'showPagesOf', { title })}
              look={ICON_SOLO_LOOK.PLAIN}
              disclosure={{ isExpanded: isOpen, controls: pagesId }}
              onClick={() => folding.setChapterOpen(id, !isOpen)}
            />
          ) : (
            <span className={foldSpace()} aria-hidden={true} />
          ))}
        <GuideTreeRow
          page={row}
          kind={kind}
          isChosen={id === chosenId}
          isCompact={isCompact}
          onChoose={onChoose}
        />
        {isFolding && hasArrayGotItems(children) && (
          <span className={count()}>{children.length}</span>
        )}
        {isMovingHere && (
          <span className={movingHere()}>{tTree('movingHere')}</span>
        )}
        {canAddUnder && (
          <IconSoloButton
            ref={openerRef}
            icon={ICONS.PLUS}
            look={ICON_SOLO_LOOK.PLAIN}
            ariaLabel={t('addPageUnder', { title })}
            onClick={() => {
              folding?.setChapterOpen(id, true);
              openAdding();
            }}
          />
        )}
        {canMove && (
          <SortableRowMoves id={id} title={title} position={position} />
        )}
        {canMove && kind === GUIDE_ROW_KIND.PAGE && (
          <span className={menu()}>
            <GuidePageMenu id={id} title={title} />
          </span>
        )}
      </div>
      {renderPages && isOpen && (
        <div id={pagesId}>
          {renderPages(
            isAdding && (
              <li>
                <GuideTitleBox
                  label={t('newPageIn', { title })}
                  addRow={addRow}
                />
              </li>
            ),
          )}
        </div>
      )}
    </li>
  );
};

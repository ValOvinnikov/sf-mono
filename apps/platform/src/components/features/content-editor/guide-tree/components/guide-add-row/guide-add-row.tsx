import { GuideTitleBox } from '@platform/components/features/content-editor/guide-title-box';
import { Button } from '@platform/components/shared/button';
import { Icon } from '@platform/components/shared/icon';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { GUIDE_ROW_KIND, type TGuideRowKind } from '@platform/constants/guide';
import { ICON_SIZE } from '@platform/constants/icon';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { useGuideAddRow } from '@platform/utils/use-guide-add-row/use-guide-add-row';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';
import { ICONS, SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';

import { guideAddRowVariants } from './guide-add-row-variants';

export type TGuideAddRowProps = {
  parent: TPageTreeRow;
  kind: TGuideRowKind;
};

export const GuideAddRow = ({ parent, kind }: TGuideAddRowProps) => {
  const t = useTranslations('guide');
  const title = usePageTreeTitle()(parent);
  const addRow = useGuideAddRow(parent.id);
  const { isOpen, openerRef, open } = addRow;
  const isChapter = kind === GUIDE_ROW_KIND.CHAPTER;
  const { root } = guideAddRowVariants();

  return (
    <li className={root()}>
      {isOpen ? (
        <GuideTitleBox
          label={isChapter ? t('newChapter') : t('newPageIn', { title })}
          addRow={addRow}
        />
      ) : (
        <Button
          ref={openerRef}
          size={SIZE.XS}
          variant={BUTTON_VARIANT.GHOST}
          onClick={open}
        >
          <Icon name={ICONS.PLUS} size={ICON_SIZE.SM} />
          {isChapter ? t('addChapter') : t('addPageTo', { title })}
        </Button>
      )}
    </li>
  );
};

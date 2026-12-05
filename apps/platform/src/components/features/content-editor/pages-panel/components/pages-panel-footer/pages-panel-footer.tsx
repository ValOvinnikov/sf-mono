import { GuideTitleBox } from '@platform/components/features/content-editor/guide-title-box';
import { Button } from '@platform/components/shared/button';
import { Icon } from '@platform/components/shared/icon';
import { Text } from '@platform/components/shared/text';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { ICON_SIZE } from '@platform/constants/icon';
import { PAGES_PANEL_PUBLISH_ROW_TEST_ID } from '@platform/constants/pages-panel';
import { useGuideTreeContext } from '@platform/context/guide-tree-context';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { useGuideAddRow } from '@platform/utils/use-guide-add-row/use-guide-add-row';
import { ICONS, SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';

import { pagesPanelFooterVariants } from './pages-panel-footer-variants';
import { usePublishAll } from './use-publish-all';

export type TPagesPanelFooterProps = {
  top: TPageTreeRow;
};

export const PagesPanelFooter = ({ top }: TPagesPanelFooterProps) => {
  const t = useTranslations('pagesPanel');
  const tPublish = useTranslations('contentEditor.publish');
  const { canEdit } = useGuideTreeContext();
  const addRow = useGuideAddRow(top.id);
  const { isOpen: isAdding, openerRef, open: openAdding } = addRow;
  const { changeCount, isShown, isPending, publish } = usePublishAll(top);
  const { root, addButton, publishRow } = pagesPanelFooterVariants();

  if (!canEdit) return null;

  return (
    <div className={root()}>
      {isAdding ? (
        <GuideTitleBox label={t('newPage')} addRow={addRow} />
      ) : (
        <Button
          ref={openerRef}
          variant={BUTTON_VARIANT.UNSTYLED}
          className={addButton()}
          onClick={openAdding}
        >
          <Icon name={ICONS.PLUS} size={ICON_SIZE.SM} />
          {t('addPage')}
        </Button>
      )}
      {isShown && (
        <div
          className={publishRow()}
          data-testid={PAGES_PANEL_PUBLISH_ROW_TEST_ID}
        >
          <Text as="span" variant="meta">
            {t('changedCount', { count: changeCount })}
          </Text>
          <Button
            size={SIZE.XS}
            isPending={isPending}
            pendingLabel={tPublish('publishing')}
            onClick={publish}
          >
            {t('publishAll')}
          </Button>
        </div>
      )}
    </div>
  );
};

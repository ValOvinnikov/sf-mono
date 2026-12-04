'use client';

import { Menu } from '@base-ui/react/menu';
import { Button } from '@platform/components/shared/button';
import { Icon } from '@platform/components/shared/icon';
import {
  MENU_SIDE_OFFSET,
  menuSurfaceVariants,
} from '@platform/components/shared/menu-surface';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { ICON_SIZE } from '@platform/constants/icon';
import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { useCanTakeContentAction } from '@platform/context/content-viewer-provider';
import type { TAuthorPrompt } from '@platform/server/content/load-author-prompt';
import type { TContentListTarget } from '@platform/utils/content-list-query/content-list-query';
import { useStartNewDocument } from '@platform/utils/use-start-new-document/use-start-new-document';
import { ICONS } from '@shinefold/config';
import { isPermanentContentType } from '@shinefold/config/content-model';
import { hasArrayGotMultipleItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { Fragment } from 'react';

export type TNewContentActionProps = {
  target: TContentListTarget;
  authorPrompt?: TAuthorPrompt;
};

export const NewContentAction = ({
  target,
  authorPrompt,
}: TNewContentActionProps) => {
  const { section } = target;
  const t = useTranslations('contentList');
  const tTree = useTranslations('pageTree');
  const tEditor = useTranslations('contentEditor');
  const { isPending, start, startGuide, authorDialog } = useStartNewDocument(
    target,
    authorPrompt,
  );
  const can = useCanTakeContentAction();
  const newTypes = CONTENT_SECTION_EDITORS[section].types.filter(
    (type) => !isPermanentContentType(type) && can(type, CONTENT_ACTION.CREATE),
  );
  const [firstType] = newTypes;
  const { positioner, popup, item } = menuSurfaceVariants();
  const label = tEditor(`sections.${section}.newAction`);

  if (!firstType) return null;

  const content = (
    <>
      <Icon name={ICONS.PLUS} size={ICON_SIZE.XL} />
      {label}
    </>
  );

  const trigger = !hasArrayGotMultipleItems(newTypes) ? (
    <Button
      variant={BUTTON_VARIANT.PRIMARY}
      focusGround={FOCUS_RING_GROUND.BG}
      isPending={isPending}
      pendingLabel={t('creating')}
      onClick={() => start(firstType)}
    >
      {content}
    </Button>
  ) : (
    <Menu.Root>
      <Menu.Trigger
        render={
          <Button
            variant={BUTTON_VARIANT.PRIMARY}
            focusGround={FOCUS_RING_GROUND.BG}
            isPending={isPending}
            pendingLabel={t('creating')}
          />
        }
      >
        {content}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          align="end"
          sideOffset={MENU_SIDE_OFFSET}
          className={positioner()}
        >
          <Menu.Popup aria-label={t('newKindLabel')} className={popup()}>
            {newTypes.map((type) => (
              <Fragment key={type}>
                <Menu.Item className={item()} onClick={() => start(type)}>
                  {t(`kinds.${type}`)}
                </Menu.Item>
                {type === ADDED_PAGE_TYPE && (
                  <Menu.Item className={item()} onClick={startGuide}>
                    {tTree('guide')}
                  </Menu.Item>
                )}
              </Fragment>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );

  return (
    <>
      {trigger}
      {authorDialog}
    </>
  );
};

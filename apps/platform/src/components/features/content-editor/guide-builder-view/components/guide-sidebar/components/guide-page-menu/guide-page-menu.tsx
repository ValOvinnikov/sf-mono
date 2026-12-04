'use client';

import { Menu } from '@base-ui/react/menu';
import { useGuideSidebarContext } from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/guide-sidebar-context';
import { Icon } from '@platform/components/shared/icon';
import {
  MENU_SIDE_OFFSET,
  menuSurfaceVariants,
} from '@platform/components/shared/menu-surface';
import { MoreActionsMenu } from '@platform/components/shared/more-actions-menu';
import { ICONS } from '@shinefold/config';
import type { TMaybeNull } from '@shinefold/config/types';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef } from 'react';

import { guidePageMenuVariants } from './guide-page-menu-variants';

export type TGuidePageMenuProps = {
  id: string;
  title: string;
};

export const GuidePageMenu = ({ id, title }: TGuidePageMenuProps) => {
  const t = useTranslations('guide');
  const tList = useTranslations('contentList');
  const { chapters, nesting, titleOf, moveToChapter, claimMovedFocus } =
    useGuideSidebarContext();
  const triggerRef = useRef<TMaybeNull<HTMLButtonElement>>(null);
  const reasonId = useId();
  const chapterIds = chapters
    .map((chapter) => chapter.id)
    .filter((chapterId) => nesting.canNestUnder(id, chapterId));
  const { positioner, popup, item } = menuSurfaceVariants();
  const { chevron, unavailable, body, reason } = guidePageMenuVariants();

  useEffect(() => {
    if (claimMovedFocus(id)) triggerRef.current?.focus();
  }, [claimMovedFocus, id]);

  return (
    <MoreActionsMenu
      label={tList('rowActionsLabel', { title })}
      triggerRef={triggerRef}
    >
      {hasArrayGotItems(chapterIds) ? (
        <Menu.SubmenuRoot>
          <Menu.SubmenuTrigger openOnHover={false} className={item()}>
            {t('moveToChapter')}
            <Icon name={ICONS.CHEVRON_RIGHT} className={chevron()} />
          </Menu.SubmenuTrigger>
          <Menu.Portal>
            <Menu.Positioner
              sideOffset={MENU_SIDE_OFFSET}
              className={positioner()}
            >
              <Menu.Popup
                aria-label={t('moveToChapterLabel', { title })}
                className={popup()}
              >
                {chapterIds.map((chapterId) => (
                  <Menu.Item
                    key={chapterId}
                    className={item()}
                    onClick={() => moveToChapter(id, chapterId)}
                  >
                    {titleOf(chapterId)}
                  </Menu.Item>
                ))}
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.SubmenuRoot>
      ) : (
        <Menu.Item
          className={item({ class: unavailable() })}
          disabled={true}
          aria-label={t('moveToChapter')}
          aria-describedby={reasonId}
        >
          <span className={body()}>
            {t('moveToChapter')}
            <span id={reasonId} className={reason()}>
              {t('noOtherChapter')}
            </span>
          </span>
        </Menu.Item>
      )}
    </MoreActionsMenu>
  );
};

'use client';

import { Menu } from '@base-ui/react/menu';
import { Toolbar } from '@base-ui/react/toolbar';
import { useInsertBlock } from '@platform/components/features/content-editor/fields/rich-text-field/components/insert-control/use-insert-block';
import { RichTextInsertMenuItem } from '@platform/components/features/content-editor/fields/rich-text-field/components/insert-menu-item/rich-text-insert-menu-item';
import { useRichTextInsertsContext } from '@platform/components/features/content-editor/fields/rich-text-field/components/inserts-context/rich-text-inserts-context';
import { Icon } from '@platform/components/shared/icon';
import {
  MENU_SIDE_OFFSET,
  menuSurfaceVariants,
} from '@platform/components/shared/menu-surface';
import { useToolbarLayout } from '@platform/components/shared/portable-text-editor';
import { portableTextEditorToggleButtonVariants } from '@platform/components/shared/portable-text-editor/components/toolbar/components/toggle-button/portable-text-editor-toggle-button-variants';
import { Tooltip } from '@platform/components/shared/tooltip';
import { ICON_SIZE } from '@platform/constants/icon';
import { ICONS } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';

import { richTextInsertMenuVariants } from './rich-text-insert-menu-variants';

export const RichTextInsertMenu = () => {
  const t = useTranslations('contentEditor.richText.insert');
  const { inserts } = useRichTextInsertsContext();
  const insertBlock = useInsertBlock();
  const hasInserted = useRef(false);
  const { button } = portableTextEditorToggleButtonVariants();
  const { positioner, popup, item } = menuSurfaceVariants();
  const { isCompact } = useToolbarLayout();
  const {
    trigger,
    label: labelSlot,
    item: insertItem,
  } = richTextInsertMenuVariants({ isCompact });
  const label = t('insert');
  const triggerButton = (
    <Toolbar.Button
      render={<Menu.Trigger />}
      className={button({ class: trigger() })}
    >
      <Icon name={ICONS.PLUS} size={ICON_SIZE.XS} />
      <span className={labelSlot()}>{label}</span>
      <Icon name={ICONS.CHEVRON_DOWN} size={ICON_SIZE.XS} />
    </Toolbar.Button>
  );

  return (
    <Menu.Root
      onOpenChange={(isOpen) => {
        if (isOpen) hasInserted.current = false;
      }}
    >
      {isCompact ? (
        <Tooltip
          label={label}
          side="top"
          align="center"
          trigger={triggerButton}
        />
      ) : (
        triggerButton
      )}
      <Menu.Portal>
        <Menu.Positioner
          side="bottom"
          align="end"
          sideOffset={MENU_SIDE_OFFSET}
          className={positioner()}
        >
          <Menu.Popup
            aria-label={label}
            finalFocus={() => !hasInserted.current}
            className={popup()}
          >
            {inserts.map((insert) => (
              <Menu.Item
                key={insert.type}
                onClick={() => {
                  hasInserted.current = true;
                  insertBlock(insert, { isSlashCommand: false });
                }}
                className={item({ class: insertItem() })}
              >
                <RichTextInsertMenuItem type={insert.type} icon={insert.icon} />
              </Menu.Item>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
};

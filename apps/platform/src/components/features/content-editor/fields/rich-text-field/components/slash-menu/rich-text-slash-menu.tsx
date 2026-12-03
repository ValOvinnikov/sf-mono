'use client';

import { useInsertBlock } from '@platform/components/features/content-editor/fields/rich-text-field/components/insert-control/use-insert-block';
import { RichTextInsertMenuItem } from '@platform/components/features/content-editor/fields/rich-text-field/components/insert-menu-item/rich-text-insert-menu-item';
import {
  slashMenuItemId,
  useRichTextInsertsContext,
} from '@platform/components/features/content-editor/fields/rich-text-field/components/inserts-context/rich-text-inserts-context';
import {
  MENU_SIDE_OFFSET,
  menuSurfaceVariants,
} from '@platform/components/shared/menu-surface';
import { useTranslations } from 'next-intl';
import { createPortal } from 'react-dom';

import { richTextSlashMenuVariants } from './rich-text-slash-menu-variants';
import { useSlashMenu } from './use-slash-menu';

export const RichTextSlashMenu = () => {
  const t = useTranslations('contentEditor.richText.insert');
  const { slashMenu, slashMenuId } = useRichTextInsertsContext();
  const matches = useSlashMenu();
  const insertBlock = useInsertBlock();
  const { positioner, popup, item } = menuSurfaceVariants();
  const { root, item: insertItem } = richTextSlashMenuVariants();

  if (!slashMenu) return null;

  const {
    highlighted,
    anchor: { top, left },
  } = slashMenu;

  return createPortal(
    <div
      className={positioner({ class: root() })}
      style={{ top: top + MENU_SIDE_OFFSET, left }}
    >
      <div
        id={slashMenuId}
        role="listbox"
        aria-label={t('insert')}
        className={popup()}
      >
        {matches.map((insert, index) => (
          <div
            key={insert.type}
            id={slashMenuItemId(slashMenuId, index)}
            role="option"
            aria-selected={index === highlighted}
            data-highlighted={index === highlighted ? '' : undefined}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => insertBlock(insert, { isSlashCommand: true })}
            className={item({ class: insertItem() })}
          >
            <RichTextInsertMenuItem type={insert.type} icon={insert.icon} />
          </div>
        ))}
      </div>
    </div>,
    document.body,
  );
};

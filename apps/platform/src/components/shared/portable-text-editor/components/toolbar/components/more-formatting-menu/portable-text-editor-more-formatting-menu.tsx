'use client';

import { Menu } from '@base-ui/react/menu';
import { Toolbar } from '@base-ui/react/toolbar';
import { Icon } from '@platform/components/shared/icon';
import {
  MENU_SIDE_OFFSET,
  menuSurfaceVariants,
} from '@platform/components/shared/menu-surface';
import { PortableTextEditorToolbarGlyph } from '@platform/components/shared/portable-text-editor/components/toolbar/components/glyph/portable-text-editor-toolbar-glyph';
import { portableTextEditorToggleButtonVariants } from '@platform/components/shared/portable-text-editor/components/toolbar/components/toggle-button/portable-text-editor-toggle-button-variants';
import { portableTextEditorToolbarVariants } from '@platform/components/shared/portable-text-editor/components/toolbar/portable-text-editor-toolbar-variants';
import type { TToolbarToggle } from '@platform/components/shared/portable-text-editor/components/toolbar/use-toolbar-format-toggles';
import type { TPortableTextEditorSize } from '@platform/components/shared/portable-text-editor/portable-text-editor-variants';
import { Tooltip } from '@platform/components/shared/tooltip';
import { ICON_SIZE } from '@platform/constants/icon';
import { ICONS } from '@shinefold/config';
import { useTranslations } from 'next-intl';

export type TPortableTextEditorMoreFormattingMenuProps = {
  items: readonly TToolbarToggle[];
  size: TPortableTextEditorSize;
};

export const PortableTextEditorMoreFormattingMenu = ({
  items,
  size,
}: TPortableTextEditorMoreFormattingMenuProps) => {
  const t = useTranslations('portableTextEditorToolbar');
  const label = t('moreFormatting');
  const { button } = portableTextEditorToggleButtonVariants({
    isActive: items.some(({ isActive }) => isActive),
    isIconOnly: true,
    size,
  });
  const { positioner, popup, item } = menuSurfaceVariants();
  const { checkedMenuItem } = portableTextEditorToolbarVariants();

  return (
    <Menu.Root>
      <Tooltip
        label={label}
        side="top"
        align="center"
        trigger={
          <Toolbar.Button
            render={<Menu.Trigger />}
            aria-label={label}
            className={button()}
          >
            <PortableTextEditorToolbarGlyph icon={ICONS.MORE} size={size} />
          </Toolbar.Button>
        }
      />
      <Menu.Portal>
        <Menu.Positioner
          side="bottom"
          align="start"
          sideOffset={MENU_SIDE_OFFSET}
          className={positioner()}
        >
          <Menu.Popup aria-label={label} className={popup()}>
            {items.map(
              ({ key, label: itemLabel, icon, isActive, onToggle }) => (
                <Menu.CheckboxItem
                  key={key}
                  checked={isActive}
                  onCheckedChange={onToggle}
                  closeOnClick={true}
                  className={item({ class: checkedMenuItem() })}
                >
                  {icon && <Icon name={icon} size={ICON_SIZE.XS} />}
                  {itemLabel}
                </Menu.CheckboxItem>
              ),
            )}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
};

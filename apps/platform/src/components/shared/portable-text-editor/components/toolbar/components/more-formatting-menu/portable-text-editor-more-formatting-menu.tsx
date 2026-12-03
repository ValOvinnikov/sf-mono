'use client';

import { Menu } from '@base-ui/react/menu';
import { Toolbar } from '@base-ui/react/toolbar';
import { Icon } from '@platform/components/shared/icon';
import { menuSurfaceVariants } from '@platform/components/shared/menu-surface';
import { PortableTextEditorToolbarGlyph } from '@platform/components/shared/portable-text-editor/components/toolbar/components/glyph/portable-text-editor-toolbar-glyph';
import { portableTextEditorToggleButtonVariants } from '@platform/components/shared/portable-text-editor/components/toolbar/components/toggle-button/portable-text-editor-toggle-button-variants';
import type { TToolbarDecorator } from '@platform/components/shared/portable-text-editor/components/toolbar/toolbar-decorators';
import type { TPortableTextEditorSize } from '@platform/components/shared/portable-text-editor/portable-text-editor-variants';
import { Tooltip } from '@platform/components/shared/tooltip';
import { ICON_SIZE } from '@platform/constants/icon';
import { ICONS } from '@shinefold/config';
import { useTranslations } from 'next-intl';

import { portableTextEditorMoreFormattingMenuVariants } from './portable-text-editor-more-formatting-menu-variants';

export type TPortableTextEditorMoreFormattingMenuProps = {
  decorators: readonly TToolbarDecorator[];
  activeDecorators: readonly string[];
  onToggle: (decorator: string) => void;
  size: TPortableTextEditorSize;
};

export const PortableTextEditorMoreFormattingMenu = ({
  decorators,
  activeDecorators,
  onToggle,
  size,
}: TPortableTextEditorMoreFormattingMenuProps) => {
  const t = useTranslations('portableTextEditorToolbar');
  const label = t('moreFormatting');
  const isActive = decorators.some(({ decorator }) =>
    activeDecorators.includes(decorator),
  );
  const { button } = portableTextEditorToggleButtonVariants({
    isActive,
    isIconOnly: true,
    size,
  });
  const { positioner, popup, item } = menuSurfaceVariants();
  const { checkedItem } = portableTextEditorMoreFormattingMenuVariants();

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
          sideOffset={6}
          className={positioner()}
        >
          <Menu.Popup aria-label={label} className={popup()}>
            {decorators.map(({ decorator, labelKey, icon }) => (
              <Menu.CheckboxItem
                key={decorator}
                checked={activeDecorators.includes(decorator)}
                onCheckedChange={() => onToggle(decorator)}
                closeOnClick={true}
                className={item({ class: checkedItem() })}
              >
                <Icon name={icon} size={ICON_SIZE.XS} />
                {t(labelKey)}
              </Menu.CheckboxItem>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
};

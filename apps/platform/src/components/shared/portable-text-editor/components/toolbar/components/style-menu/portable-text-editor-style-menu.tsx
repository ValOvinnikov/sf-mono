'use client';

import { Menu } from '@base-ui/react/menu';
import { Toolbar } from '@base-ui/react/toolbar';
import { Icon } from '@platform/components/shared/icon';
import {
  MENU_SIDE_OFFSET,
  menuSurfaceVariants,
} from '@platform/components/shared/menu-surface';
import { portableTextEditorToggleButtonVariants } from '@platform/components/shared/portable-text-editor/components/toolbar/components/toggle-button/portable-text-editor-toggle-button-variants';
import { portableTextEditorToolbarVariants } from '@platform/components/shared/portable-text-editor/components/toolbar/portable-text-editor-toolbar-variants';
import type { TToolbarStyle } from '@platform/components/shared/portable-text-editor/components/toolbar/toolbar-styles';
import type { TPortableTextEditorSize } from '@platform/components/shared/portable-text-editor/portable-text-editor-variants';
import { ICON_SIZE } from '@platform/constants/icon';
import { ICONS, type TMaybeUndefined } from '@shinefold/config';
import { useTranslations } from 'next-intl';

import { portableTextEditorStyleMenuVariants } from './portable-text-editor-style-menu-variants';

export type TPortableTextEditorStyleMenuProps = {
  styles: readonly TToolbarStyle[];
  activeStyle: TMaybeUndefined<string>;
  onStyleChange: (style: string) => void;
  size: TPortableTextEditorSize;
};

export const PortableTextEditorStyleMenu = ({
  styles,
  activeStyle,
  onStyleChange,
  size,
}: TPortableTextEditorStyleMenuProps) => {
  const t = useTranslations('portableTextEditorToolbar');
  const current = styles.find(({ style }) => style === activeStyle);
  const { button } = portableTextEditorToggleButtonVariants({ size });
  const { positioner, popup, item } = menuSurfaceVariants();
  const { checkedMenuItem } = portableTextEditorToolbarVariants();
  const { trigger } = portableTextEditorStyleMenuVariants();

  return (
    <Menu.Root>
      <Toolbar.Button
        render={<Menu.Trigger />}
        className={button({ class: trigger() })}
      >
        {t(current?.labelKey ?? 'textStyle')}
        <Icon name={ICONS.CHEVRON_DOWN} size={ICON_SIZE.XS} />
      </Toolbar.Button>
      <Menu.Portal>
        <Menu.Positioner
          side="bottom"
          align="start"
          sideOffset={MENU_SIDE_OFFSET}
          className={positioner()}
        >
          <Menu.Popup aria-label={t('textStyle')} className={popup()}>
            <Menu.RadioGroup
              value={current?.style ?? null}
              onValueChange={(style: string) => onStyleChange(style)}
            >
              {styles.map(({ style, labelKey }) => (
                <Menu.RadioItem
                  key={style}
                  value={style}
                  closeOnClick={true}
                  className={item({ class: checkedMenuItem() })}
                >
                  {t(labelKey)}
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
};

'use client';

import { Menu } from '@base-ui/react/menu';
import type { TBlockCardAction } from '@platform/components/features/content-editor/fields/rich-text-field/components/block-card-actions/block-card-action-list';
import { IconSoloControl } from '@platform/components/shared/icon-solo-control';
import {
  MENU_SIDE_OFFSET,
  menuSurfaceVariants,
} from '@platform/components/shared/menu-surface';
import { ICONS } from '@shinefold/config';
import { useTranslations } from 'next-intl';

import { richTextBlockCardMoreActionsVariants } from './rich-text-block-card-more-actions-variants';

type TRichTextBlockCardMoreActionsProps = {
  actions: readonly TBlockCardAction[];
};

export const RichTextBlockCardMoreActions = ({
  actions,
}: TRichTextBlockCardMoreActionsProps) => {
  const t = useTranslations('contentEditor.richText.insert');
  const label = t('moreActions');
  const { positioner, popup, item } = menuSurfaceVariants();

  return (
    <Menu.Root>
      <IconSoloControl
        ariaLabel={label}
        tooltip={label}
        icon={ICONS.MORE}
        isTooltipEndAligned={true}
        control={<Menu.Trigger />}
        className={richTextBlockCardMoreActionsVariants()}
      />
      <Menu.Portal>
        <Menu.Positioner
          align="end"
          sideOffset={MENU_SIDE_OFFSET}
          className={positioner()}
        >
          <Menu.Popup aria-label={label} className={popup()}>
            {actions.map(({ id, label: actionLabel, onSelect, isDisabled }) => (
              <Menu.Item
                key={id}
                disabled={isDisabled}
                onClick={onSelect}
                className={item()}
              >
                {actionLabel}
              </Menu.Item>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
};

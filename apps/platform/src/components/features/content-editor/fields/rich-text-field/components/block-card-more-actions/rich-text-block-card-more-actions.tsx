'use client';

import { Menu } from '@base-ui/react/menu';
import type { TBlockCardAction } from '@platform/components/features/content-editor/fields/rich-text-field/components/block-card-actions/block-card-action-list';
import { menuSurfaceVariants } from '@platform/components/shared/menu-surface';
import { MoreActionsMenu } from '@platform/components/shared/more-actions-menu';
import { useTranslations } from 'next-intl';

import { richTextBlockCardMoreActionsVariants } from './rich-text-block-card-more-actions-variants';

type TRichTextBlockCardMoreActionsProps = {
  actions: readonly TBlockCardAction[];
};

export const RichTextBlockCardMoreActions = ({
  actions,
}: TRichTextBlockCardMoreActionsProps) => {
  const t = useTranslations('contentEditor.richText.insert');
  const { item } = menuSurfaceVariants();

  return (
    <MoreActionsMenu
      label={t('moreActions')}
      className={richTextBlockCardMoreActionsVariants()}
    >
      {actions.map(({ id, label, onSelect, isDisabled }) => (
        <Menu.Item
          key={id}
          disabled={isDisabled}
          onClick={onSelect}
          className={item()}
        >
          {label}
        </Menu.Item>
      ))}
    </MoreActionsMenu>
  );
};

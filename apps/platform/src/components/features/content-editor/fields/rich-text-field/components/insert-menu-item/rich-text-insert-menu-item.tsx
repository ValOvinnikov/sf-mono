import {
  richTextInsertCopyKey,
  type TRichTextInsert,
} from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import { useRichTextInsertName } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/use-rich-text-insert-name';
import { Icon } from '@platform/components/shared/icon';
import { Text } from '@platform/components/shared/text';
import { ICON_SIZE } from '@platform/constants/icon';
import { useTranslations } from 'next-intl';

import { richTextInsertMenuItemVariants } from './rich-text-insert-menu-item-variants';

type TRichTextInsertMenuItemProps = {
  insert: Pick<TRichTextInsert, 'type' | 'icon' | 'hintValues'>;
};

export const RichTextInsertMenuItem = ({
  insert: { type, icon, hintValues },
}: TRichTextInsertMenuItemProps) => {
  const t = useTranslations('contentEditor.richText.insert');
  const nameOf = useRichTextInsertName();
  const { tile, label } = richTextInsertMenuItemVariants();

  return (
    <>
      <span className={tile()}>
        <Icon name={icon} size={ICON_SIZE.XS} />
      </span>
      <span className={label()}>
        {nameOf(type)}
        <Text as="span" variant="meta">
          {t(richTextInsertCopyKey.hint(type), hintValues)}
        </Text>
      </span>
    </>
  );
};

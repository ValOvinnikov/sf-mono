import { richTextBlockCardVariants } from '@platform/components/features/content-editor/fields/rich-text-field/components/block-card/rich-text-block-card-variants';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import type { BlockObjectRenderProps } from '@portabletext/editor';
import { useTranslations } from 'next-intl';

type TRichTextLockedBlockProps = Pick<
  BlockObjectRenderProps,
  'attributes' | 'children' | 'node' | 'selected'
>;

export const RichTextLockedBlock = ({
  attributes,
  children,
  node,
  selected,
}: TRichTextLockedBlockProps) => {
  const tModel = useTranslations('contentModel');
  const t = useTranslations('contentDocumentForm');
  const { card, kind, note } = richTextBlockCardVariants({
    isSelected: selected,
  });

  return (
    <div {...attributes}>
      <div contentEditable={false} className={card()}>
        <span className={kind()}>
          {tModel(contentModelCopy.typeTitle(node._type))}
        </span>
        <span className={note()}>{t('comingSoon')}</span>
      </div>
      {children}
    </div>
  );
};

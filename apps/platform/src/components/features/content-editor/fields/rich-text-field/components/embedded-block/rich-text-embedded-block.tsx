import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import type { BlockObjectRenderProps } from '@portabletext/editor';
import { useTranslations } from 'next-intl';

import { richTextEmbeddedBlockVariants } from './rich-text-embedded-block-variants';

type TRichTextEmbeddedBlockProps = Pick<
  BlockObjectRenderProps,
  'attributes' | 'children' | 'node' | 'selected'
>;

export const RichTextEmbeddedBlock = ({
  attributes,
  children,
  node,
  selected,
}: TRichTextEmbeddedBlockProps) => {
  const tModel = useTranslations('contentModel');
  const t = useTranslations('contentDocumentForm');
  const { card, kind, note } = richTextEmbeddedBlockVariants({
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

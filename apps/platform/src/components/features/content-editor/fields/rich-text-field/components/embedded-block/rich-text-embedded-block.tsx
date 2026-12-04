import { RichTextBlockCard } from '@platform/components/features/content-editor/fields/rich-text-field/components/block-card/rich-text-block-card';
import { RichTextLockedBlock } from '@platform/components/features/content-editor/fields/rich-text-field/components/locked-block/rich-text-locked-block';
import { findRichTextInsert } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/registry';
import type { BlockObjectRenderProps } from '@portabletext/editor';

type TRichTextEmbeddedBlockProps = Pick<
  BlockObjectRenderProps,
  'attributes' | 'children' | 'node' | 'path' | 'selected'
>;

export const RichTextEmbeddedBlock = (props: TRichTextEmbeddedBlockProps) => {
  const insert = findRichTextInsert(props.node._type);

  return insert ? (
    <RichTextBlockCard {...props} insert={insert} />
  ) : (
    <RichTextLockedBlock {...props} />
  );
};

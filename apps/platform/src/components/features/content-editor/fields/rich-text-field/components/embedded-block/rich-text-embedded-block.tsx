'use client';

import { RichTextBlockCard } from '@platform/components/features/content-editor/fields/rich-text-field/components/block-card/rich-text-block-card';
import { useRichTextInsertsContext } from '@platform/components/features/content-editor/fields/rich-text-field/components/inserts-context/rich-text-inserts-context';
import { RichTextLockedBlock } from '@platform/components/features/content-editor/fields/rich-text-field/components/locked-block/rich-text-locked-block';
import { findRichTextInsert } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/registry';
import type { BlockObjectRenderProps } from '@portabletext/editor';

type TRichTextEmbeddedBlockProps = Pick<
  BlockObjectRenderProps,
  'attributes' | 'children' | 'node' | 'path' | 'selected'
>;

export const RichTextEmbeddedBlock = (props: TRichTextEmbeddedBlockProps) => {
  const { canOpenForms } = useRichTextInsertsContext();
  const insert = findRichTextInsert(props.node._type);

  return insert && (canOpenForms || !insert.Form) ? (
    <RichTextBlockCard {...props} insert={insert} />
  ) : (
    <RichTextLockedBlock {...props} />
  );
};

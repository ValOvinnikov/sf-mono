'use client';

import { usePlaceBlock } from '@platform/components/features/content-editor/fields/rich-text-field/components/insert-control/use-insert-block';
import { useRichTextInsertsContext } from '@platform/components/features/content-editor/fields/rich-text-field/components/inserts-context/rich-text-inserts-context';
import { useEditor } from '@portabletext/editor';
import { Suspense } from 'react';

export const RichTextInsertChooser = () => {
  const editor = useEditor();
  const placeBlock = usePlaceBlock();
  const { choice, setChoice } = useRichTextInsertsContext();
  const Chooser = choice?.insert.Chooser;

  if (!choice || !Chooser) return null;

  return (
    <Suspense>
      <Chooser
        onChoose={(fields) => {
          setChoice(undefined);
          placeBlock(choice, fields);
        }}
        onClose={() => {
          setChoice(undefined);
          editor.send({ type: 'focus' });
        }}
      />
    </Suspense>
  );
};

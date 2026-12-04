'use client';

import { Toolbar } from '@base-ui/react/toolbar';
import { RichTextInsertChooser } from '@platform/components/features/content-editor/fields/rich-text-field/components/insert-chooser/rich-text-insert-chooser';
import { RichTextInsertMenu } from '@platform/components/features/content-editor/fields/rich-text-field/components/insert-menu/rich-text-insert-menu';
import { useRichTextInsertsContext } from '@platform/components/features/content-editor/fields/rich-text-field/components/inserts-context/rich-text-inserts-context';
import { RichTextSlashMenu } from '@platform/components/features/content-editor/fields/rich-text-field/components/slash-menu/rich-text-slash-menu';
import { portableTextEditorToolbarVariants } from '@platform/components/shared/portable-text-editor/components/toolbar/portable-text-editor-toolbar-variants';
import { hasLength } from '@shinefold/utils/primitives';

import { useBlockEnter } from './use-block-enter';

export const RichTextInsertControl = () => {
  const { inserts } = useRichTextInsertsContext();
  const { divider } = portableTextEditorToolbarVariants();

  useBlockEnter();

  if (!hasLength(inserts)) return null;

  return (
    <>
      <Toolbar.Separator className={divider()} />
      <RichTextInsertMenu />
      <RichTextSlashMenu />
      <RichTextInsertChooser />
    </>
  );
};

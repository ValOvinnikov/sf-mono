import { MoreActions } from '@platform/components/features/content-editor/more-actions';
import { PublishAction } from '@platform/components/features/content-editor/publish-action';
import { SaveStatus } from '@platform/components/features/content-editor/save-status';
import type { ReactNode } from 'react';

import { editorHeaderActionsVariants } from './editor-header-actions-variants';

type TEditorHeaderActionsProps = {
  preview?: ReactNode;
};

export const EditorHeaderActions = ({ preview }: TEditorHeaderActionsProps) => {
  const { desktopOnly } = editorHeaderActionsVariants();

  return (
    <>
      <SaveStatus />
      {preview}
      <MoreActions />
      <div className={desktopOnly()}>
        <PublishAction />
      </div>
    </>
  );
};

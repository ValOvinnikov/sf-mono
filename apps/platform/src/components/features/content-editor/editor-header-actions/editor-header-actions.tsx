'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import {
  MoreActions,
  type TMoreActionsProps,
} from '@platform/components/features/content-editor/more-actions';
import { PublishAction } from '@platform/components/features/content-editor/publish-action';
import {
  isAutomaticRedirectDocument,
  isPermanentContentType,
} from '@shinefold/config/content-model';
import type { ReactNode } from 'react';

import { DraftSaveStatus } from './components/draft-save-status/draft-save-status';
import { editorHeaderActionsVariants } from './editor-header-actions-variants';

type TEditorHeaderActionsProps = Partial<
  Pick<TMoreActionsProps, 'moveToTrash'>
> &
  Pick<TMoreActionsProps, 'listHref'> & {
    preview?: ReactNode;
  };

export const EditorHeaderActions = ({
  moveToTrash,
  listHref,
  preview,
}: TEditorHeaderActionsProps) => {
  const { document, readOnlyNoticeId } = useContentDocumentForm();
  const { desktopOnly } = editorHeaderActionsVariants();
  const canMoveToTrash =
    (!readOnlyNoticeId || isAutomaticRedirectDocument(document)) &&
    !isPermanentContentType(document._type);

  return (
    <>
      <DraftSaveStatus />
      {preview}
      {moveToTrash && canMoveToTrash && (
        <MoreActions moveToTrash={moveToTrash} listHref={listHref} />
      )}
      <div className={desktopOnly()}>
        <PublishAction />
      </div>
    </>
  );
};

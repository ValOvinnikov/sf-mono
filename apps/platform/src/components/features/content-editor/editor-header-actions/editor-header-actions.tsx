'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { LanguageSwitcher } from '@platform/components/features/content-editor/language-switcher';
import {
  MoreActions,
  type TMoreActionsProps,
} from '@platform/components/features/content-editor/more-actions';
import { PublishAction } from '@platform/components/features/content-editor/publish-action';
import { isAutomaticRedirectDocument } from '@shinefold/config/content-model';
import type { ReactNode } from 'react';

import { DraftSaveStatus } from './components/draft-save-status/draft-save-status';
import { editorHeaderActionsVariants } from './editor-header-actions-variants';
import { useUntranslatedDescriptions } from './use-untranslated-descriptions';

export type TEditorHeaderActionsProps = {
  actions: Pick<TMoreActionsProps, 'moveToTrash' | 'revert'>;
  listHref: string;
  preview?: ReactNode;
};

export const EditorHeaderActions = ({
  actions: { moveToTrash, revert },
  listHref,
  preview,
}: TEditorHeaderActionsProps) => {
  const { document, readOnlyNoticeId } = useContentDocumentForm();
  const untranslatedDescriptions = useUntranslatedDescriptions();
  const { desktopOnly } = editorHeaderActionsVariants();

  return (
    <>
      <DraftSaveStatus />
      {preview}
      <LanguageSwitcher descriptions={untranslatedDescriptions} />
      {(!readOnlyNoticeId || isAutomaticRedirectDocument(document)) && (
        <MoreActions
          moveToTrash={moveToTrash}
          revert={revert}
          listHref={listHref}
        />
      )}
      <div className={desktopOnly()}>
        <PublishAction />
      </div>
    </>
  );
};

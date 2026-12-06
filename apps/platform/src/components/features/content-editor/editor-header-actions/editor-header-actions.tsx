'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { LanguageSwitcher } from '@platform/components/features/content-editor/language-switcher';
import {
  MoreActions,
  type TMoreActionsProps,
} from '@platform/components/features/content-editor/more-actions';
import {
  PublishAction,
  useHasDraft,
} from '@platform/components/features/content-editor/publish-action';
import { PublishReason } from '@platform/components/features/content-editor/publish-reason';
import { useViewOnlySection } from '@platform/context/content-viewer-provider';
import { isAutomaticRedirectDocument } from '@shinefold/config/content-model';
import { type ReactNode, useId } from 'react';

import { DraftSaveStatus } from './components/draft-save-status/draft-save-status';
import { editorHeaderActionsVariants } from './editor-header-actions-variants';
import { useUntranslatedDescriptions } from './use-untranslated-descriptions';

export type TEditorHeaderActionsProps = {
  actions: Pick<TMoreActionsProps, 'moveToTrash' | 'revert' | 'duplicate'>;
  listHref: string;
  preview?: ReactNode;
  previewToggle?: ReactNode;
};

export const EditorHeaderActions = ({
  actions: { moveToTrash, revert, duplicate },
  listHref,
  preview,
  previewToggle,
}: TEditorHeaderActionsProps) => {
  const { document, readOnlyNoticeId } = useContentDocumentForm();
  const isViewOnly = Boolean(useViewOnlySection(document._type));
  const untranslatedDescriptions = useUntranslatedDescriptions();
  const reasonId = useId();
  const hasDraft = useHasDraft();
  const { root, status, language, more, desktopOnly, twoColumnOnly } =
    editorHeaderActionsVariants();

  return (
    <div className={root()}>
      {!isViewOnly && (
        <span className={status()}>
          <DraftSaveStatus />
          <span className={desktopOnly()}>
            <PublishReason id={reasonId} isShown={!hasDraft} />
          </span>
        </span>
      )}
      <LanguageSwitcher
        className={language()}
        descriptions={untranslatedDescriptions}
      />
      <div className={desktopOnly()}>{preview}</div>
      <div className={twoColumnOnly()}>{previewToggle}</div>
      {!isViewOnly &&
        (!readOnlyNoticeId || isAutomaticRedirectDocument(document)) && (
          <div className={more()}>
            <MoreActions
              moveToTrash={moveToTrash}
              revert={revert}
              duplicate={duplicate}
              listHref={listHref}
            />
          </div>
        )}
      {!isViewOnly && (
        <div className={desktopOnly()}>
          <PublishAction reasonId={reasonId} />
        </div>
      )}
    </div>
  );
};

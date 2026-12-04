'use client';

import { EditorImagesProvider } from '@platform/components/features/content-editor/media/editor-images-provider';
import { LiveRegionProvider } from '@platform/components/shared/live-region';
import type { TContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import { toRequiredChildProblems } from '@platform/utils/required-child-problems/required-child-problems';
import { useContentDocumentTitle } from '@platform/utils/use-content-document-title/use-content-document-title';
import {
  type TContentModelContext,
  validateContentDocument,
} from '@shinefold/config/content-model';
import type { IWithChildren } from '@shinefold/config/react';
import { useContext, useMemo } from 'react';

import { DraftLeaveProtection } from './components/draft-leave-protection/draft-leave-protection';
import {
  ContentDocumentFormContext,
  type TContentDocumentFormContext,
} from './content-document-form-context';
import type {
  TContentDocumentActions,
  TContentEditorSite,
  TContentReferences,
} from './content-document-form-types';
import { DraftSaveGroupContext } from './draft-save-group';
import { useDocumentStatus } from './use-document-status';
import { useDocumentWrites } from './use-document-writes';
import { useDraftAutosave } from './use-draft-autosave';
import { useDraftSaveGroup } from './use-draft-save-group';
import { useFormLanguage } from './use-form-language';
import { useLeftFields } from './use-left-fields';
import { useReferencedDocuments } from './use-referenced-documents';
import { useRevealTarget } from './use-reveal-target';

type TContentDocumentFormProviderProps = IWithChildren & {
  loaded: TContentEditorDocument;
  actions: TContentDocumentActions;
  context: TContentModelContext;
  references: TContentReferences;
  site: TContentEditorSite;
  readOnlyNoticeId?: string;
};

export const ContentDocumentFormProvider = ({
  loaded,
  actions: { saveDraft, publishContent },
  context,
  references: initialReferences,
  site,
  readOnlyNoticeId,
  children,
}: TContentDocumentFormProviderProps) => {
  const { document: initialDocument, revision } = loaded;
  const { document, write, writeNow } = useDocumentWrites(initialDocument);
  const { references, rememberReferences } =
    useReferencedDocuments(initialReferences);
  const language = useFormLanguage(document, context.defaultLanguage);
  const draftSave = useDraftAutosave({
    document,
    revision,
    saveDraft,
    isEnabled: !readOnlyNoticeId,
  });
  const pageTitle = useContentDocumentTitle(document, language);
  const leftFields = useLeftFields(draftSave.saveNow);
  const reveal = useRevealTarget(document);
  const documentStatus = useDocumentStatus(loaded, draftSave);
  const { group, isRoot } = useDraftSaveGroup({
    draftSave,
    document,
    status: documentStatus.status,
    markPublished: () => documentStatus.markPublished(),
  });
  const problems = useMemo(
    () =>
      toRequiredChildProblems(
        document,
        validateContentDocument(document, context),
      ),
    [document, context],
  );

  const value: TContentDocumentFormContext = {
    document,
    references,
    rememberReferences,
    context,
    language,
    site,
    problems,
    readOnlyNoticeId,
    setFieldValue: (steps, fieldValue) => {
      write(steps, fieldValue);
      draftSave.noteChange();
    },
    writeFieldValueNow: writeNow,
    ...leftFields,
    ...reveal,
    draftSave,
    ...documentStatus,
    publishContent,
  };

  return (
    <ContentDocumentFormContext value={value}>
      <DraftSaveGroupContext value={group}>
        {isRoot && (
          <DraftLeaveProtection save={group.combined} pageTitle={pageTitle} />
        )}
        <EditorImagesProvider
          tenantId={references.tenantId}
          initialDocument={initialDocument}
        >
          <LiveRegionProvider>{children}</LiveRegionProvider>
        </EditorImagesProvider>
      </DraftSaveGroupContext>
    </ContentDocumentFormContext>
  );
};

export const useContentDocumentForm = (): TContentDocumentFormContext => {
  const value = useContext(ContentDocumentFormContext);

  if (!value) {
    throw new Error(
      'useContentDocumentForm must be used within ContentDocumentFormProvider',
    );
  }

  return value;
};

'use client';

import { EditorImagesProvider } from '@platform/components/features/content-editor/media/editor-images-provider';
import { LiveRegionProvider } from '@platform/components/shared/live-region';
import type { TPublishContent } from '@platform/server/content/publish-content-result';
import type { TContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import { type TContentValueStep } from '@platform/utils/content-field-at/content-field-at';
import { writeContentValueAt } from '@platform/utils/content-value-at/content-value-at';
import { useContentDocumentTitle } from '@platform/utils/use-content-document-title/use-content-document-title';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import {
  type TContentModelContext,
  type TContentPath,
  type TContentProblem,
  validateContentDocument,
} from '@shinefold/config/content-model';
import type { IWithChildren } from '@shinefold/config/react';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { createContext, useContext, useMemo, useState } from 'react';

import { DraftLeaveProtection } from './components/draft-leave-protection/draft-leave-protection';
import type {
  TContentDocumentActions,
  TContentEditorSite,
  TContentReferences,
} from './content-document-form-types';
import { DraftSaveGroupContext } from './draft-save-group';
import { useDocumentStatus } from './use-document-status';
import { useDraftAutosave } from './use-draft-autosave';
import { useDraftSaveGroup } from './use-draft-save-group';
import { useLeftFields } from './use-left-fields';
import { useReferencedDocuments } from './use-referenced-documents';
import { type TRevealTarget, useRevealTarget } from './use-reveal-target';

type TContentDocumentFormContext = {
  document: TContentDocument;
  references: TContentReferences;
  rememberReferences: ReturnType<
    typeof useReferencedDocuments
  >['rememberReferences'];
  context: TContentModelContext;
  language: TLocaleIsoCode;
  site: TContentEditorSite;
  problems: readonly TContentProblem[];
  readOnlyNoticeId: TMaybeUndefined<string>;
  setFieldValue: (steps: readonly TContentValueStep[], value: unknown) => void;
  isFieldLeft: (path: TContentPath) => boolean;
  markFieldLeft: (path: TContentPath) => void;
  revealProblemsUnder: (path: TContentPath) => void;
  revealTarget: TMaybeUndefined<TRevealTarget>;
  revealField: (path: TContentPath) => void;
  endReveal: () => void;
  draftSave: ReturnType<typeof useDraftAutosave>;
  status: TContentEditorDocument['status'];
  publishContent: TMaybeUndefined<TPublishContent>;
  markPublished: () => void;
};

const ContentDocumentFormContext =
  createContext<TMaybeUndefined<TContentDocumentFormContext>>(undefined);

type TContentDocumentFormProviderProps = IWithChildren & {
  loaded: TContentEditorDocument;
  actions: TContentDocumentActions;
  context: TContentModelContext;
  references: TContentReferences;
  site: TContentEditorSite;
  readOnlyNoticeId?: string;
};

export const ContentDocumentFormProvider = ({
  loaded: { document: initialDocument, revision, status: loadedStatus },
  actions: { saveDraft, publishContent },
  context,
  references: initialReferences,
  site,
  readOnlyNoticeId,
  children,
}: TContentDocumentFormProviderProps) => {
  const [document, setDocument] = useState(initialDocument);
  const { references, rememberReferences } =
    useReferencedDocuments(initialReferences);
  const language = context.defaultLanguage;
  const draftSave = useDraftAutosave({
    document,
    revision,
    saveDraft,
    isEnabled: !readOnlyNoticeId,
  });
  const pageTitle = useContentDocumentTitle(document, language);
  const leftFields = useLeftFields(draftSave.saveNow);
  const reveal = useRevealTarget(document);
  const documentStatus = useDocumentStatus(loadedStatus, draftSave.savedAt);
  const { group, isRoot } = useDraftSaveGroup({
    draftSave,
    document,
    status: documentStatus.status,
  });
  const problems = useMemo(
    () => validateContentDocument(document, context),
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
      setDocument(
        (current) =>
          ({
            ...writeContentValueAt(current, steps, fieldValue),
            _id: current._id,
            _type: current._type,
          }) satisfies TContentDocument,
      );
      draftSave.noteChange();
    },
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

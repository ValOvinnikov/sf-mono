'use client';

import { LiveRegionProvider } from '@platform/components/shared/live-region';
import type { TContentDocumentStatus } from '@platform/constants/content-editor';
import type { TPublishContent } from '@platform/server/content/publish-content-result';
import type { TSaveContentDraft } from '@platform/server/content/save-content-draft-action';
import { type TContentValueStep } from '@platform/utils/content-field-at/content-field-at';
import {
  startsWithContentPath,
  toContentPathKey,
} from '@platform/utils/content-path/content-path';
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

import { useDocumentStatus } from './use-document-status';
import { useDraftAutosave } from './use-draft-autosave';
import { useDraftLeaveProtection } from './use-draft-leave-protection';
import { type TRevealTarget, useRevealTarget } from './use-reveal-target';

type TContentDocumentFormContext = {
  document: TContentDocument;
  context: TContentModelContext;
  language: TLocaleIsoCode;
  siteAddress: string;
  problems: readonly TContentProblem[];
  archivedNoticeId: TMaybeUndefined<string>;
  setFieldValue: (steps: readonly TContentValueStep[], value: unknown) => void;
  isFieldLeft: (path: TContentPath) => boolean;
  markFieldLeft: (path: TContentPath) => void;
  revealProblemsUnder: (path: TContentPath) => void;
  revealTarget: TMaybeUndefined<TRevealTarget>;
  revealField: (path: TContentPath) => void;
  endReveal: () => void;
  draftSave: ReturnType<typeof useDraftAutosave>;
  status: TContentDocumentStatus;
  publishContent: TPublishContent;
  markPublished: (revision: number) => void;
};

const ContentDocumentFormContext =
  createContext<TMaybeUndefined<TContentDocumentFormContext>>(undefined);

type TContentDocumentFormProviderProps = IWithChildren & {
  initialDocument: TContentDocument;
  revision: number;
  saveDraft: TSaveContentDraft;
  publishContent: TPublishContent;
  status: TContentDocumentStatus;
  context: TContentModelContext;
  siteAddress: string;
  archivedNoticeId?: string;
};

export const ContentDocumentFormProvider = ({
  initialDocument,
  revision,
  saveDraft,
  publishContent,
  status: loadedStatus,
  context,
  siteAddress,
  archivedNoticeId,
  children,
}: TContentDocumentFormProviderProps) => {
  const [document, setDocument] = useState(initialDocument);
  const language = context.defaultLanguage;
  const draftSave = useDraftAutosave({
    document,
    revision,
    saveDraft,
    isEnabled: !archivedNoticeId,
  });
  useDraftLeaveProtection({
    autosave: draftSave,
    document,
    pageTitle: useContentDocumentTitle(document, language),
  });
  const [leftPaths, setLeftPaths] = useState<ReadonlySet<string>>(new Set());
  const [revealedPaths, setRevealedPaths] = useState<readonly TContentPath[]>(
    [],
  );
  const reveal = useRevealTarget(document);
  const documentStatus = useDocumentStatus(loadedStatus, draftSave);
  const problems = useMemo(
    () => validateContentDocument(document, context),
    [document, context],
  );

  const value: TContentDocumentFormContext = {
    document,
    context,
    language,
    siteAddress,
    problems,
    archivedNoticeId,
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
    isFieldLeft: (path) =>
      leftPaths.has(toContentPathKey(path)) ||
      revealedPaths.some((prefix) => startsWithContentPath(path, prefix)),
    markFieldLeft: (path) => {
      setLeftPaths((current) => new Set(current).add(toContentPathKey(path)));
      void draftSave.saveNow();
    },
    revealProblemsUnder: (path) =>
      setRevealedPaths((current) => [...current, path]),
    ...reveal,
    draftSave,
    ...documentStatus,
    publishContent,
  };

  return (
    <ContentDocumentFormContext value={value}>
      <LiveRegionProvider>{children}</LiveRegionProvider>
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

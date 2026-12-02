'use client';

import type { TSaveContentDraft } from '@platform/server/content/save-content-draft-action';
import { type TContentValueStep } from '@platform/utils/content-field-at/content-field-at';
import { writeContentValueAt } from '@platform/utils/content-value-at/content-value-at';
import { useContentDocumentTitle } from '@platform/utils/use-content-document-title/use-content-document-title';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import {
  type TContentModelContext,
  type TContentProblem,
  validateContentDocument,
} from '@shinefold/config/content-model';
import type { IWithChildren } from '@shinefold/config/react';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { createContext, useContext, useMemo, useState } from 'react';

import { useDraftAutosave } from './use-draft-autosave';
import { useDraftLeaveProtection } from './use-draft-leave-protection';

type TContentDocumentFormContext = {
  document: TContentDocument;
  context: TContentModelContext;
  language: TLocaleIsoCode;
  siteAddress: string;
  problems: readonly TContentProblem[];
  archivedNoticeId: TMaybeUndefined<string>;
  setFieldValue: (steps: readonly TContentValueStep[], value: unknown) => void;
  isFieldLeft: (path: readonly string[]) => boolean;
  markFieldLeft: (path: readonly string[]) => void;
  draftSave: ReturnType<typeof useDraftAutosave>;
};

const ContentDocumentFormContext =
  createContext<TMaybeUndefined<TContentDocumentFormContext>>(undefined);

type TContentDocumentFormProviderProps = IWithChildren & {
  initialDocument: TContentDocument;
  revision: number;
  saveDraft: TSaveContentDraft;
  context: TContentModelContext;
  siteAddress: string;
  archivedNoticeId?: string;
};

const toPathKey = (path: readonly string[]) => path.join('.');

export const ContentDocumentFormProvider = ({
  initialDocument,
  revision,
  saveDraft,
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
    isFieldLeft: (path) => leftPaths.has(toPathKey(path)),
    markFieldLeft: (path) => {
      setLeftPaths((current) => new Set(current).add(toPathKey(path)));
      void draftSave.saveNow();
    },
    draftSave,
  };

  return (
    <ContentDocumentFormContext value={value}>
      {children}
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

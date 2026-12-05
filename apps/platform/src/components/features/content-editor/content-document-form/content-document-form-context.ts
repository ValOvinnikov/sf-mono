'use client';

import type { TPublishContent } from '@platform/server/content/publish-content-result';
import type { TContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import type { TContentValueStep } from '@platform/utils/content-field-at/content-field-at';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type {
  TContentModelContext,
  TContentPath,
  TContentProblem,
} from '@shinefold/config/content-model';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { createContext, useContext } from 'react';

import type { TContentEditorSite } from './content-document-form-types';
import type { useDraftAutosave } from './use-draft-autosave';
import type { useReferencedDocuments } from './use-referenced-documents';
import type { TRevealTarget } from './use-reveal-target';

export type TContentDocumentFormContext = ReturnType<
  typeof useReferencedDocuments
> & {
  document: TContentDocument;
  context: TContentModelContext;
  language: TLocaleIsoCode;
  site: TContentEditorSite;
  problems: readonly TContentProblem[];
  showReturnedProblems: (problems: readonly TContentProblem[]) => void;
  documentProblemAlertId: string;
  readOnlyNoticeId: TMaybeUndefined<string>;
  setFieldValue: (steps: readonly TContentValueStep[], value: unknown) => void;
  writeFieldValueNow: (
    steps: readonly TContentValueStep[],
    value: unknown,
  ) => TContentDocument;
  isFieldLeft: (path: TContentPath) => boolean;
  markFieldLeft: (path: TContentPath) => void;
  revealProblemsUnder: (path: TContentPath) => void;
  revealTarget: TMaybeUndefined<TRevealTarget>;
  revealField: (path: TContentPath) => void;
  endReveal: () => void;
  draftSave: ReturnType<typeof useDraftAutosave>;
  status: TContentEditorDocument['status'];
  publishedAt: TMaybeUndefined<Date>;
  publishCount: number;
  publishContent: TMaybeUndefined<TPublishContent>;
  markPublished: (publishedAt?: Date) => void;
  markChanged: () => void;
  markUnpublished: () => void;
};

export const ContentDocumentFormContext =
  createContext<TMaybeUndefined<TContentDocumentFormContext>>(undefined);

export const useContentDocumentForm = (): TContentDocumentFormContext => {
  const value = useContext(ContentDocumentFormContext);

  if (!value) {
    throw new Error(
      'useContentDocumentForm must be used within ContentDocumentFormProvider',
    );
  }

  return value;
};

'use client';

import { LiveRegionProvider } from '@platform/components/shared/live-region';
import { type TContentValueStep } from '@platform/utils/content-field-at/content-field-at';
import {
  startsWithContentPath,
  toContentPathKey,
} from '@platform/utils/content-path/content-path';
import { writeContentValueAt } from '@platform/utils/content-value-at/content-value-at';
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
};

const ContentDocumentFormContext =
  createContext<TMaybeUndefined<TContentDocumentFormContext>>(undefined);

type TContentDocumentFormProviderProps = IWithChildren & {
  initialDocument: TContentDocument;
  context: TContentModelContext;
  siteAddress: string;
  archivedNoticeId?: string;
};

export const ContentDocumentFormProvider = ({
  initialDocument,
  context,
  siteAddress,
  archivedNoticeId,
  children,
}: TContentDocumentFormProviderProps) => {
  const [document, setDocument] = useState(initialDocument);
  const [leftPaths, setLeftPaths] = useState<ReadonlySet<string>>(new Set());
  const [revealedPaths, setRevealedPaths] = useState<readonly TContentPath[]>(
    [],
  );
  const problems = useMemo(
    () => validateContentDocument(document, context),
    [document, context],
  );

  const value: TContentDocumentFormContext = {
    document,
    context,
    language: context.defaultLanguage,
    siteAddress,
    problems,
    archivedNoticeId,
    setFieldValue: (steps, fieldValue) =>
      setDocument(
        (current) =>
          ({
            ...writeContentValueAt(current, steps, fieldValue),
            _id: current._id,
            _type: current._type,
          }) satisfies TContentDocument,
      ),
    isFieldLeft: (path) =>
      leftPaths.has(toContentPathKey(path)) ||
      revealedPaths.some((prefix) => startsWithContentPath(path, prefix)),
    markFieldLeft: (path) =>
      setLeftPaths((current) => new Set(current).add(toContentPathKey(path))),
    revealProblemsUnder: (path) =>
      setRevealedPaths((current) => [...current, path]),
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

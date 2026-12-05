'use client';

import {
  ContentDocumentForm,
  useContentDocumentForm,
} from '@platform/components/features/content-editor/content-document-form';
import { EditorDocumentProvider } from '@platform/components/features/content-editor/editor-document-provider';
import { FOCUSABLE_SELECTOR } from '@platform/constants/focusable';
import { isOutcomeSuccess, type TMaybeNull } from '@shinefold/config';
import type { TContentPath } from '@shinefold/config/content-model';
import type { IWithChildren } from '@shinefold/config/react';
import { useEffect, useRef } from 'react';

import { InPlaceDocumentStatus } from './components/in-place-document-status/in-place-document-status';
import { RevealInPlace } from './components/reveal-in-place/reveal-in-place';
import { useInPlaceDocuments } from './in-place-documents-context';
import { useInPlaceDocument } from './use-in-place-document';

type TInPlaceDocumentProps = Partial<IWithChildren> & {
  documentId: string;
  revealPath?: TContentPath;
};

export const InPlaceDocument = ({
  documentId,
  revealPath,
  children,
}: TInPlaceDocumentProps) => {
  const { saveDraft, loadDocument } = useInPlaceDocuments();
  const {
    context,
    references: { tenantId },
    site,
    readOnlyNoticeId,
  } = useContentDocumentForm();
  const { result, retry } = useInPlaceDocument(documentId);
  const formRef = useRef<TMaybeNull<HTMLDivElement>>(null);
  const isLoaded = Boolean(result && isOutcomeSuccess(result));

  useEffect(() => {
    if (isLoaded) {
      formRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus();
    }
  }, [isLoaded]);

  if (!result) {
    return <InPlaceDocumentStatus />;
  }

  if (!isOutcomeSuccess(result)) {
    return <InPlaceDocumentStatus onRetry={retry} />;
  }

  return (
    <div ref={formRef}>
      <EditorDocumentProvider
        loaded={result.loaded}
        actions={{
          saveDraft: (input) => saveDraft(documentId, input),
          loadDraft: () => loadDocument(documentId),
        }}
        setup={{
          context,
          references: { tenantId, documents: result.referencedDocuments },
          site,
        }}
        readOnlyNoticeId={readOnlyNoticeId}
      >
        <ContentDocumentForm />
        <RevealInPlace path={revealPath} />
        {children}
      </EditorDocumentProvider>
    </div>
  );
};

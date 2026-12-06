'use client';

import type { TContentDocumentSetup } from '@platform/components/features/content-editor/content-document-form';
import {
  EditorDocumentProvider,
  type TEditorDocumentActions,
} from '@platform/components/features/content-editor/editor-document-provider';
import { OwnerOnlyNotice } from '@platform/components/features/content-editor/owner-only-notice';
import { useViewOnlySection } from '@platform/context/content-viewer-provider';
import type { TContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import type { IWithChildren } from '@shinefold/config/react';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useId } from 'react';

type TInPlaceFormProps = IWithChildren & {
  loaded: TContentEditorDocument;
  actions: TEditorDocumentActions;
  setup: TContentDocumentSetup;
  hostReadOnlyNoticeId: TMaybeUndefined<string>;
};

export const InPlaceForm = ({
  loaded,
  actions,
  setup,
  hostReadOnlyNoticeId,
  children,
}: TInPlaceFormProps) => {
  const ownerOnlyNoticeId = useId();
  const { _type: type } = loaded.document;
  const isViewOnly = Boolean(useViewOnlySection(type));

  return (
    <EditorDocumentProvider
      loaded={loaded}
      actions={actions}
      setup={setup}
      readOnlyNoticeId={
        hostReadOnlyNoticeId ?? (isViewOnly ? ownerOnlyNoticeId : undefined)
      }
    >
      {!hostReadOnlyNoticeId && (
        <OwnerOnlyNotice id={ownerOnlyNoticeId} type={type} />
      )}
      {children}
    </EditorDocumentProvider>
  );
};

'use client';

import { ChangedElsewhereDialog } from '@platform/components/features/content-editor/changed-elsewhere-dialog';
import type { TChangedElsewhereActions } from '@platform/components/features/content-editor/changed-elsewhere-dialog/use-changed-elsewhere-choice';
import {
  ContentDocumentFormProvider,
  type TContentDocumentActions,
  type TContentDocumentSetup,
} from '@platform/components/features/content-editor/content-document-form';
import type { TReloadedContentDocument } from '@platform/server/content/load-content-draft-action';
import type { TDocumentRevertActions } from '@platform/server/content/revert-content-result';
import type { TContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import { isOutcomeSuccess } from '@shinefold/config';
import type { IWithChildren } from '@shinefold/config/react';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useState } from 'react';

import { EditorDocumentReloadContext } from './editor-document-reload-context';

export type TEditorDocumentActions = TContentDocumentActions &
  TChangedElsewhereActions &
  Partial<TDocumentRevertActions>;

type TEditorDocumentProviderProps = IWithChildren & {
  loaded: TContentEditorDocument;
  actions: TEditorDocumentActions;
  setup: TContentDocumentSetup;
  readOnlyNoticeId: TMaybeUndefined<string>;
  listHref: string;
};

export const EditorDocumentProvider = ({
  loaded: initiallyLoaded,
  actions,
  setup: { context, references, site },
  readOnlyNoticeId,
  listHref,
  children,
}: TEditorDocumentProviderProps) => {
  const [reloaded, setReloaded] = useState<TReloadedContentDocument>();
  const loaded = reloaded?.loaded ?? initiallyLoaded;

  const reload = async () => {
    const result = await actions.loadDraft().catch(() => undefined);
    if (!result || !isOutcomeSuccess(result)) return false;
    setReloaded(result);
    return true;
  };

  return (
    <EditorDocumentReloadContext value={reload}>
      <ContentDocumentFormProvider
        key={loaded.revision}
        loaded={loaded}
        actions={actions}
        context={context}
        references={
          reloaded
            ? { ...references, documents: reloaded.referencedDocuments }
            : references
        }
        site={site}
        readOnlyNoticeId={readOnlyNoticeId}
      >
        {children}
        <ChangedElsewhereDialog
          loadDraft={actions.loadDraft}
          createContent={actions.createContent}
          listHref={listHref}
          onLoaded={setReloaded}
        />
      </ContentDocumentFormProvider>
    </EditorDocumentReloadContext>
  );
};

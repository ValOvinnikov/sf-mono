'use client';

import {
  ContentDocumentForm,
  useContentDocumentForm,
} from '@platform/components/features/content-editor/content-document-form';
import { EditorViewSplit } from '@platform/components/features/content-editor/editor-view-split';
import { ModulePreview } from '@platform/components/features/content-editor/module-editor-view/components/module-preview/module-preview';
import type { TSharedChangePage } from '@platform/server/content/publish-set/publish-set-types';
import type { TColorMode } from '@shinefold/config';
import type { ReactNode } from 'react';

import { moduleEditorViewVariants } from './module-editor-view-variants';

type TModuleEditorViewProps = {
  pages: readonly TSharedChangePage[];
  siteColorMode: TColorMode;
  usedOnCard: ReactNode;
};

export const ModuleEditorView = ({
  pages,
  siteColorMode,
  usedOnCard,
}: TModuleEditorViewProps) => {
  const {
    document,
    references: { tenantId },
  } = useContentDocumentForm();

  return (
    <EditorViewSplit
      edit={
        <div className={moduleEditorViewVariants()}>
          <ContentDocumentForm />
          {usedOnCard}
        </div>
      }
      preview={
        <ModulePreview
          tenantId={tenantId}
          moduleId={document._id}
          pages={pages}
          siteColorMode={siteColorMode}
        />
      }
    />
  );
};

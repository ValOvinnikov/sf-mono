'use client';

import {
  ContentDocumentForm,
  useContentDocumentForm,
} from '@platform/components/features/content-editor/content-document-form';
import { ModulePreview } from '@platform/components/features/content-editor/module-editor-view/components/module-preview/module-preview';
import { ViewSplit } from '@platform/components/shared/view-split';
import { useViewTabs } from '@platform/components/shared/view-tabs';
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
  const tabs = useViewTabs();

  return (
    <ViewSplit
      tabs={tabs}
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
      isPreviewSticky={true}
    />
  );
};

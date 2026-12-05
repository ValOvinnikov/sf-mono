'use client';

import { useEditorPreviewMemory } from '@platform/components/features/content-editor/editor-preview-memory';
import { ViewSplit } from '@platform/components/shared/view-split';
import { useViewTabs } from '@platform/components/shared/view-tabs';
import {
  EDIT_PREVIEW_VIEWS,
  VIEW_SPLIT_LAYOUT,
} from '@platform/constants/view-tabs';
import type { ReactNode } from 'react';

const [, PREVIEW_VIEW] = EDIT_PREVIEW_VIEWS;

type TEditorViewSplitProps = {
  edit: ReactNode;
  preview: ReactNode;
};

export const EditorViewSplit = ({ edit, preview }: TEditorViewSplitProps) => {
  const tabs = useViewTabs();
  const { isHidden } = useEditorPreviewMemory();
  const isPreviewTabOpen = tabs.hasTabPanels && tabs.view === PREVIEW_VIEW;

  return (
    <ViewSplit
      tabs={tabs}
      edit={edit}
      preview={(!isHidden || isPreviewTabOpen) && preview}
      isPreviewSticky={true}
      layout={
        isHidden ? VIEW_SPLIT_LAYOUT.PREVIEW_HIDDEN : VIEW_SPLIT_LAYOUT.WIDE
      }
    />
  );
};

import {
  type TViewTabsState,
  ViewTabs,
} from '@platform/components/shared/view-tabs';
import type { ReactNode } from 'react';

import { viewSplitVariants } from './view-split-variants';

type TViewSplitProps = {
  tabs: TViewTabsState;
  edit: ReactNode;
  preview: ReactNode;
  isPreviewSticky?: boolean;
};

export const ViewSplit = ({
  tabs: { view, tabsProps, panelProps },
  edit,
  preview,
  isPreviewSticky,
}: TViewSplitProps) => {
  const { root, editPane, previewPane } = viewSplitVariants({
    view,
    isPreviewSticky,
  });

  return (
    <div className={root()}>
      <ViewTabs {...tabsProps} />
      <div {...panelProps('edit')} className={editPane()}>
        {edit}
      </div>
      <div {...panelProps('preview')} className={previewPane()}>
        {preview}
      </div>
    </div>
  );
};

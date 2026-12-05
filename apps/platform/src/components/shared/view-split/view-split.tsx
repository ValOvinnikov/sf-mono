'use client';

import { LoadingStatus } from '@platform/components/shared/loading-status';
import {
  type TViewTabs,
  ViewTabs,
} from '@platform/components/shared/view-tabs';
import { SHELL_WIDE_CONTENT_ATTRIBUTE } from '@platform/constants/shell-frame';
import {
  type TEditPreviewView,
  type TViewSplitLayout,
  VIEW_SPLIT_EDIT_PANE_TEST_ID,
  VIEW_SPLIT_LAYOUT,
} from '@platform/constants/view-tabs';
import { useIsNavigatingInPlace } from '@platform/context/unsaved-changes-provider';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { viewSplitVariants } from './view-split-variants';

type TViewSplitProps = {
  tabs: TViewTabs<TEditPreviewView>;
  edit: ReactNode;
  preview: ReactNode;
  isPreviewSticky?: boolean;
  layout?: TViewSplitLayout;
};

export const ViewSplit = ({
  tabs: { view, tabsProps, panelProps },
  edit,
  preview,
  isPreviewSticky,
  layout = VIEW_SPLIT_LAYOUT.EVEN,
}: TViewSplitProps) => {
  const t = useTranslations('viewTabs');
  const isEditLoading = useIsNavigatingInPlace();
  const { root, editPane, previewPane } = viewSplitVariants({
    view,
    isPreviewSticky,
    isEditLoading,
    layout,
  });

  return (
    <div
      className={root()}
      {...(layout === VIEW_SPLIT_LAYOUT.WIDE && {
        [SHELL_WIDE_CONTENT_ATTRIBUTE]: '',
      })}
    >
      <ViewTabs {...tabsProps} />
      <div
        {...panelProps('edit')}
        className={editPane()}
        aria-busy={isEditLoading || undefined}
        inert={isEditLoading}
        data-testid={VIEW_SPLIT_EDIT_PANE_TEST_ID}
      >
        {edit}
      </div>
      <LoadingStatus isLoading={isEditLoading} label={t('editLoading')} />
      <div {...panelProps('preview')} className={previewPane()}>
        {preview}
      </div>
    </div>
  );
};

'use client';

import { GuidePagePreview } from '@platform/components/features/content-editor/guide-builder-view/components/guide-page-preview/guide-page-preview';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import type { TColorMode } from '@shinefold/config';
import type { IWithChildren } from '@shinefold/config/react';
import type { TMaybeUndefined } from '@shinefold/config/types';

import { guidePreviewStackVariants } from './guide-preview-stack-variants';

export type TGuidePreviewStackProps = IWithChildren & {
  tenantId: string;
  chosen: TPageTreeRow;
  siteColorMode: TColorMode;
  savedAt: TMaybeUndefined<Date>;
};

export const GuidePreviewStack = ({
  tenantId,
  chosen,
  siteColorMode,
  savedAt,
  children,
}: TGuidePreviewStackProps) => (
  <div className={guidePreviewStackVariants()}>
    <GuidePagePreview
      tenantId={tenantId}
      page={chosen}
      siteColorMode={siteColorMode}
      savedAt={savedAt}
    />
    {children}
  </div>
);

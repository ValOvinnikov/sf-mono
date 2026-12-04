'use client';

import { GuidePagePreview } from '@platform/components/features/content-editor/guide-builder-view/components/guide-page-preview/guide-page-preview';
import { GuideReadersCard } from '@platform/components/features/content-editor/guide-builder-view/components/guide-readers-card/guide-readers-card';
import type {
  TGuideDraftPage,
  TGuideSwitches,
} from '@platform/components/features/content-editor/guide-builder-view/use-guide-switches';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';
import type { TColorMode } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';

import { guidePreviewStackVariants } from './guide-preview-stack-variants';

export type TGuidePreviewColumn = {
  switches: TGuideSwitches;
  top: TGuideDraftPage;
  chosen: TPageTreeRow;
  siteColorMode: TColorMode;
};

export type TGuidePreviewStackProps = TGuidePreviewColumn & {
  chosenPage: TMaybeUndefined<TGuideDraftPage>;
  savedAt: TMaybeUndefined<Date>;
};

export const GuidePreviewStack = ({
  switches,
  top,
  chosen,
  siteColorMode,
  chosenPage,
  savedAt,
}: TGuidePreviewStackProps) => {
  const title = usePageTreeTitle()(chosen);

  return (
    <div className={guidePreviewStackVariants()}>
      <GuidePagePreview
        tenantId={switches.tenantId}
        page={chosen}
        siteColorMode={siteColorMode}
        savedAt={savedAt}
      />
      <GuideReadersCard
        switches={switches}
        top={top}
        fullWidth={chosenPage && { page: chosenPage, title }}
      />
    </div>
  );
};

'use client';

import type { IWithChildren } from '@shinefold/config/react';
import { DRAFT_PREVIEW_FRAME_TEST_ID } from '@web/constants/draft-preview';
import { useRef } from 'react';

import { draftPreviewFrameVariants } from './draft-preview-frame-variants';
import { usePreviewFrameMessages } from './use-preview-frame-messages';

export interface IDraftPreviewFrameProps extends IWithChildren {
  platformOrigin: string;
}

/** Lets the platform's editor refresh, highlight and recolour the draft render it frames. */
export const DraftPreviewFrame = ({
  platformOrigin,
  children,
}: IDraftPreviewFrameProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  usePreviewFrameMessages(rootRef, platformOrigin);

  return (
    <div
      ref={rootRef}
      data-testid={DRAFT_PREVIEW_FRAME_TEST_ID}
      className={draftPreviewFrameVariants()}
    >
      {children}
    </div>
  );
};

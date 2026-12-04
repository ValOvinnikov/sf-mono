'use client';

import type { TUnpublishedGuidePage } from '@platform/server/content/publish-guide-result';
import type { IWithChildren } from '@shinefold/config/react';
import { createContext, use, useState } from 'react';

type TGuidePublishState = {
  unpublished: readonly TUnpublishedGuidePage[];
  setUnpublished: (pages: readonly TUnpublishedGuidePage[]) => void;
};

const GuidePublishContext = createContext<TGuidePublishState>({
  unpublished: [],
  setUnpublished: () => undefined,
});

export const GuidePublishProvider = ({ children }: IWithChildren) => {
  const [unpublished, setUnpublished] = useState<
    readonly TUnpublishedGuidePage[]
  >([]);

  return (
    <GuidePublishContext value={{ unpublished, setUnpublished }}>
      {children}
    </GuidePublishContext>
  );
};

export const useGuidePublishState = () => use(GuidePublishContext);

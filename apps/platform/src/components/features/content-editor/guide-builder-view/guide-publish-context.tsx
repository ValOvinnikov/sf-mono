'use client';

import type { IWithChildren } from '@shinefold/config/react';
import { createContext, use } from 'react';

import {
  type TGuidePublishState,
  useGuidePublishState,
} from './use-guide-publish-state';

const GuidePublishContext = createContext<TGuidePublishState>({
  unpublished: [],
  clearUnpublished: () => undefined,
  settlePublish: () => undefined,
  publishRound: 0,
  saves: {},
  noteEdit: () => undefined,
  noteSave: () => undefined,
  registerFlush: () => () => undefined,
  flushAll: async () => ({}),
});

export const GuidePublishProvider = ({ children }: IWithChildren) => (
  <GuidePublishContext value={useGuidePublishState()}>
    {children}
  </GuidePublishContext>
);

export const useGuidePublishContext = () => use(GuidePublishContext);
